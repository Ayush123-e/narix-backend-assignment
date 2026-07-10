import { TaskStatus, TaskPriority } from '@prisma/client';

export class Task {
  id!: string;
  projectId!: string;
  title!: string;
  description?: string;
  status!: TaskStatus;
  priority!: TaskPriority;
  assignee?: string;
  createdAt!: Date;
  updatedAt!: Date;
}
