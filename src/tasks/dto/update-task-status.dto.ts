import { IsEnum, IsNotEmpty } from 'class-validator';
import { TaskStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTaskStatusDto {
  @ApiProperty({
    description: 'The target status for the task transition',
    enum: TaskStatus,
    example: TaskStatus.in_progress,
  })
  @IsEnum(TaskStatus)
  @IsNotEmpty()
  status!: TaskStatus;
}
