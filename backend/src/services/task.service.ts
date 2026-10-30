import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { TaskRepository } from "../repositories/task.repository";
import { Task } from "../entities/task.entity";
import { CreateTaskDto } from "../dto/task/create-task.dto";
import { UpdateTaskDto } from "../dto/task/update-task.dto";

@Injectable()
export class TaskService {
    constructor(private readonly taskRepository: TaskRepository) { }

    async findAll(): Promise<Task[]> {
        return this.taskRepository.findAll();
    }

    async findById(id: string): Promise<Task> {
        const task = await this.taskRepository.findById(id);
        if (!task) {
            throw new NotFoundException(`Không tìm thấy công việc với id ${id}`);
        }
        return task;
    }

    async create(data: CreateTaskDto): Promise<Task> {
        // Kiểm tra dữ liệu bắt buộc
        if (!data.code?.trim()) {
            throw new BadRequestException(
                'Mã công việc không được để trống',
            );
        }

        if (!data.title?.trim()) {
            throw new BadRequestException(
                'Tên công việc không được để trống',
            );
        }

        if (!data.companyId) {
            throw new BadRequestException(
                'Vui lòng chọn doanh nghiệp',
            );
        }

        // Kiểm tra mã công việc
        const existingTask =
            await this.taskRepository.findByCode(data.code);

        if (existingTask) {
            throw new ConflictException(
                'Mã công việc đã tồn tại',
            );
        }

        // Kiểm tra ngày
        this.validateDates(data.startDate, data.dueDate);

        return this.taskRepository.create({
            code: data.code.trim(),
            title: data.title.trim(),
            description: data.description ?? null,
            companyId: data.companyId,
            skillId: data.skillId ?? null,
            location: data.location ?? null,
            startDate: data.startDate ?? null,
            dueDate: data.dueDate ?? null,
            priority: data.priority ?? 'NORMAL',
            status: 'UNASSIGNED',
        });
    }

    async update(
        id: string,
        data: UpdateTaskDto,
    ): Promise<Task> {
        const task = await this.findById(id);

        const updateData = data;

        // Kiểm tra tên công việc
        if (
            updateData.title !== undefined &&
            !updateData.title.trim()
        ) {
            throw new BadRequestException(
                'Tên công việc không được để trống',
            );
        }

        const startDate =
            updateData.startDate !== undefined
                ? updateData.startDate
                : task.startDate;

        const dueDate =
            updateData.dueDate !== undefined
                ? updateData.dueDate
                : task.dueDate;

        this.validateDates(startDate, dueDate);

        const updatedTask = await this.taskRepository.update(
            id,
            updateData,
        );

        if (!updatedTask) {
            throw new NotFoundException(
                'Không tìm thấy công việc',
            );
        }

        return updatedTask;
    }

    async delete(id: string): Promise<{ message: string }> {
        const task = await this.findById(id);

        const deleted = await this.taskRepository.softDelete(
            task.id,
        );

        if (!deleted) {
            throw new NotFoundException(
                'Không tìm thấy công việc',
            );
        }

        return {
            message: 'Xóa công việc thành công',
        };
    }

    // Kiểm tra ngày bắt đầu và ngày kết thúc
    private validateDates(
        startDate?: string | null,
        dueDate?: string | null,
    ): void {
        if (startDate && dueDate && dueDate < startDate) {
            throw new BadRequestException(
                'Ngày kết thúc không được trước ngày bắt đầu',
            );
        }
    }
}