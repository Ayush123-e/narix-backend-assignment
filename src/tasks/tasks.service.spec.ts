import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { TaskStatus, TaskPriority } from '@prisma/client';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  const mockPrismaService = {
    task: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    project: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('updateStatus', () => {
    const mockTask = {
      id: 'task-id',
      projectId: 'project-id',
      title: 'Test Task',
      description: 'Test Description',
      status: TaskStatus.todo,
      priority: TaskPriority.medium,
      assignee: 'Ayush',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should successfully transition status from todo to in_progress', async () => {
      mockPrismaService.task.findUnique.mockResolvedValue(mockTask);
      mockPrismaService.task.update.mockResolvedValue({
        ...mockTask,
        status: TaskStatus.in_progress,
      });

      const result = await service.updateStatus('task-id', TaskStatus.in_progress);

      expect(prisma.task.findUnique).toHaveBeenCalledWith({
        where: { id: 'task-id' },
      });
      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: 'task-id' },
        data: { status: TaskStatus.in_progress },
      });
      expect(result.status).toBe(TaskStatus.in_progress);
    });

    it('should successfully transition backward from done to todo', async () => {
      const doneTask = { ...mockTask, status: TaskStatus.done };
      mockPrismaService.task.findUnique.mockResolvedValue(doneTask);
      mockPrismaService.task.update.mockResolvedValue({
        ...doneTask,
        status: TaskStatus.todo,
      });

      const result = await service.updateStatus('task-id', TaskStatus.todo);

      expect(prisma.task.findUnique).toHaveBeenCalledWith({
        where: { id: 'task-id' },
      });
      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: 'task-id' },
        data: { status: TaskStatus.todo },
      });
      expect(result.status).toBe(TaskStatus.todo);
    });

    it('should block direct transition from todo to done and throw a 409 ConflictException', async () => {
      mockPrismaService.task.findUnique.mockResolvedValue(mockTask);

      await expect(
        service.updateStatus('task-id', TaskStatus.done),
      ).rejects.toThrow(ConflictException);

      expect(prisma.task.update).not.toHaveBeenCalled();
    });

    it('should throw 404 if updating status for a non-existent task', async () => {
      mockPrismaService.task.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus('non-existent-id', TaskStatus.in_progress),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.task.update).not.toHaveBeenCalled();
    });
  });
});
