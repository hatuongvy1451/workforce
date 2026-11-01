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
import { AuthModule } from './auth.module';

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
    ],
    controllers: [TaskController],
    providers: [
        TaskRepository,
        TaskService,
    ],
    exports: [TaskService],
})
export class TaskModule { }