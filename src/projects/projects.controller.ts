import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { TasksService } from '../tasks/tasks.service';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';
import { GetProjectTasksQueryDto } from '../tasks/dto/get-project-tasks-query.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly tasksService: TasksService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new project' })
  @ApiResponse({ status: 201, description: 'Project successfully created.' })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectsService.create(createProjectDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all projects' })
  @ApiResponse({ status: 200, description: 'Return all projects.' })
  findAll() {
    return this.projectsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single project by ID' })
  @ApiParam({ name: 'id', description: 'UUID string of the project to retrieve' })
  @ApiResponse({ status: 200, description: 'Project found and returned.' })
  @ApiResponse({ status: 404, description: 'Project not found.' })
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Post(':id/tasks')
  @ApiOperation({ summary: 'Create a new task under a project' })
  @ApiParam({ name: 'id', description: 'UUID of the parent project' })
  @ApiResponse({ status: 201, description: 'Task successfully created.' })
  @ApiResponse({ status: 404, description: 'Project not found.' })
  createTask(@Param('id') projectId: string, @Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(projectId, createTaskDto);
  }

  @Get(':id/tasks')
  @ApiOperation({ summary: 'Retrieve tasks under a project with advanced filtering/pagination' })
  @ApiParam({ name: 'id', description: 'UUID of the project' })
  @ApiResponse({ status: 200, description: 'Tasks found and metadata returned.' })
  @ApiResponse({ status: 404, description: 'Project not found.' })
  findProjectTasks(
    @Param('id') projectId: string,
    @Query() query: GetProjectTasksQueryDto,
  ) {
    return this.tasksService.findProjectTasks(projectId, query);
  }
}
