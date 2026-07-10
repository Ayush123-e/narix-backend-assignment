import { PrismaClient, TaskStatus, TaskPriority } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing existing database tables...');
  await prisma.task.deleteMany({});
  await prisma.project.deleteMany({});

  console.log('Seeding database with sample projects...');
  const project1 = await prisma.project.create({
    data: {
      name: 'Sprint Board API Setup',
      description: 'Design and deploy the core backend RESTful system for managing sprints.',
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Frontend Web Portal',
      description: 'Implement interactive board components, card states, and API bindings.',
    },
  });

  console.log('Seeding database with sample tasks...');
  // Project 1 Tasks (6 Tasks)
  await prisma.task.create({
    data: {
      projectId: project1.id,
      title: 'Define PostgreSQL Schema',
      description: 'Declare Project and Task tables with One-to-Many cascade constraints and query indexes.',
      status: TaskStatus.done,
      priority: TaskPriority.high,
      assignee: 'Ayush Kumar',
    },
  });

  await prisma.task.create({
    data: {
      projectId: project1.id,
      title: 'Configure Global Exception Filter',
      description: 'Construct custom response transformer to catch validation pipes and shield details in production.',
      status: TaskStatus.done,
      priority: TaskPriority.high,
      assignee: 'DeepMind Bot',
    },
  });

  await prisma.task.create({
    data: {
      projectId: project1.id,
      title: 'Setup Swagger Interactive Docs',
      description: 'Mount swagger UI configuration on /docs using NestJS Swagger decorators.',
      status: TaskStatus.in_progress,
      priority: TaskPriority.medium,
      assignee: 'Ayush Kumar',
    },
  });

  await prisma.task.create({
    data: {
      projectId: project1.id,
      title: 'Implement Task Transition Map',
      description: 'Write rules preventing todo -> done transition directly, returning 409 Conflict.',
      status: TaskStatus.in_progress,
      priority: TaskPriority.high,
      assignee: 'Developer A',
    },
  });

  await prisma.task.create({
    data: {
      projectId: project1.id,
      title: 'Setup Multi-Stage Dockerfile',
      description: 'Configure compiler builder stage and slim alpine runner container.',
      status: TaskStatus.todo,
      priority: TaskPriority.medium,
      assignee: 'DevOps Lead',
    },
  });

  await prisma.task.create({
    data: {
      projectId: project1.id,
      title: 'Deploy to Cloud Engine',
      description: 'Integrate deployment scripts and environment parameters on GCP instances.',
      status: TaskStatus.todo,
      priority: TaskPriority.low,
      assignee: 'DevOps Lead',
    },
  });

  // Project 2 Tasks (4 Tasks)
  await prisma.task.create({
    data: {
      projectId: project2.id,
      title: 'Build Core CSS Layout',
      description: 'Setup CSS reset variables, glassmorphism variables, and responsive board grid configurations.',
      status: TaskStatus.done,
      priority: TaskPriority.medium,
      assignee: 'Frontend Dev',
    },
  });

  await prisma.task.create({
    data: {
      projectId: project2.id,
      title: 'Design Task Cards',
      description: 'Implement drag-n-drop handles and badge colors matching priority levels (high=red, medium=yellow, low=blue).',
      status: TaskStatus.in_progress,
      priority: TaskPriority.high,
      assignee: 'Ayush Kumar',
    },
  });

  await prisma.task.create({
    data: {
      projectId: project2.id,
      title: 'Bind Query Parameters API',
      description: 'Construct filter sidebar hooking query inputs to GET /projects/:id/tasks.',
      status: TaskStatus.todo,
      priority: TaskPriority.medium,
      assignee: 'Frontend Dev',
    },
  });

  await prisma.task.create({
    data: {
      projectId: project2.id,
      title: 'Setup E2E Playwright Tests',
      description: 'Verify drag-n-drop status change pipelines and standard filters.',
      status: TaskStatus.todo,
      priority: TaskPriority.low,
      assignee: 'QA Tester',
    },
  });

  console.log('Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
