import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { GetProjectTasksQueryDto } from './dto/get-project-tasks-query.dto';
import { Task, TaskStatus } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly ALLOWED_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
    todo: ['todo', 'in_progress'],
    in_progress: ['todo', 'in_progress', 'done'],
    done: ['todo', 'in_progress', 'done'],
  };

  async create(projectId: string, createTaskDto: CreateTaskDto): Promise<Task> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    return this.prisma.task.create({
      data: {
        ...createTaskDto,
        projectId,
      },
    });
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    await this.findOne(id);

    return this.prisma.task.update({
      where: { id },
      data: updateTaskDto,
    });
  }

  async updateStatus(id: string, newStatus: TaskStatus): Promise<Task> {
    const task = await this.findOne(id);
    const currentStatus = task.status;

    const allowed = this.ALLOWED_TRANSITIONS[currentStatus];
    if (!allowed || !allowed.includes(newStatus)) {
      throw new ConflictException(
        `Transition from status '${currentStatus}' to '${newStatus}' is forbidden. Direct transitions from 'todo' to 'done' are not allowed.`,
      );
    }

    return this.prisma.task.update({
      where: { id },
      data: { status: newStatus },
    });
  }

  async remove(id: string): Promise<Task> {
    await this.findOne(id);

    return this.prisma.task.delete({
      where: { id },
    });
  }

  async findProjectTasks(
    projectId: string,
    query: GetProjectTasksQueryDto,
  ): Promise<{
    tasks: Task[];
    meta: {
      totalItems: number;
      itemCount: number;
      itemsPerPage: number;
      totalPages: number;
      currentPage: number;
    };
  }> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    const {
      status,
      priority,
      assignee,
      search,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
    } = query;

    const maxLimit = Math.min(limit, 50);
    const skip = (page - 1) * maxLimit;

    const where: any = { projectId };

    if (status) {
      where.status = status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (assignee) {
      where.assignee = {
        equals: assignee,
        mode: 'insensitive',
      };
    }
    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive',
      };
    }

    const [totalItems, tasks] = await Promise.all([
      this.prisma.task.count({ where }),
      this.prisma.task.findMany({
        where,
        orderBy: {
          [sort]: order,
        },
        skip,
        take: maxLimit,
      }),
    ]);

    const totalPages = Math.ceil(totalItems / maxLimit);

    return {
      tasks,
      meta: {
        totalItems,
        itemCount: tasks.length,
        itemsPerPage: maxLimit,
        totalPages,
        currentPage: page,
      },
    };
  }
}
