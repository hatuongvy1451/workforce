import { Injectable } from "@nestjs/common";
import { Task } from "../entities/task.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm/repository/Repository";
import { IsNull } from "typeorm";

@Injectable()
export class TaskRepository {
    constructor(
        @InjectRepository(Task)
        private readonly taskRepository: Repository<Task>) { }

    async findAll(): Promise<Task[]> {
        return this.taskRepository.find({
            where: { deletedAt: IsNull() },
            relations: { company: true, skill: true },
            order: { id: 'DESC' },
        });
    }

    async findById(id: string): Promise<Task | null> {
        return this.taskRepository.findOne({
            where: { id, deletedAt: IsNull() },
            relations: { company: true, skill: true },
        });
    }

    async findByCode(code: string): Promise<Task | null> {
        return this.taskRepository.findOne({
            where: { code, deletedAt: IsNull() },
            relations: { company: true, skill: true },
        });
    }

    async create(data: Partial<Task>): Promise<Task> {
        const task = this.taskRepository.create(data);
        return this.taskRepository.save(task);
    }

    async update(id: string, data: Partial<Task>): Promise<Task> {
        const task = await this.findById(id);

        if (!task) {
            throw new Error(`Task with id ${id} not found`);
        }

        Object.assign(task, data);

        return this.taskRepository.save(task);
    }

    async softDelete(id: string): Promise<boolean> {
        const task = await this.findById(id);

        if (!task) {
            throw new Error(`Task with id ${id} not found`);
        }

        task.deletedAt = new Date();
        await this.taskRepository.save(task);

        return true;
    }

    async existsByCode(code: string): Promise<boolean> {
        const count = await this.taskRepository.count({
            where: { code, deletedAt: IsNull() },
        });
        return count > 0;
    }
}
