import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Task } from '../entities/task.entity';
import { TaskAssignment } from '../entities/task-assignment.entity';
import { TaskFeedback } from '../entities/task-feedback.entity';
import { TaskHistory } from '../entities/task-history.entity';
import { Worker } from '../entities/worker.entity';
import { User } from '../entities/user.entity';

import { TaskRepository } from '../repositories/task.repository';
import { TaskService } from '../services/task.service';
import { TaskController } from '../controllers/task.controller';
import { MailModule } from './mail.module';
import { TaskAssignmentRepository } from '../repositories/task-assignment.repository';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Task,
            TaskAssignment,
            TaskFeedback,
            TaskHistory,
            Worker,
            User,
        ]),
        MailModule,
    ],
    controllers: [TaskController],
    providers: [
        TaskAssignmentRepository,
        TaskRepository,
        TaskService,
    ],
    exports: [TaskService],
})
export class TaskModule { }