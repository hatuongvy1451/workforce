import { Body, Controller, Delete, Get, Param, Patch, Post, } from '@nestjs/common';

import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, } from '@nestjs/swagger';

import { TaskService } from '../services/task.service';
import { Task } from '../entities/task.entity';
import { CreateTaskDto } from '../dto/task/create-task.dto';
import { UpdateTaskDto } from '../dto/task/update-task.dto';

@ApiTags('Tasks - Quản lý công việc')
@Controller('tasks')
export class TaskController {
    constructor(
        private readonly taskService: TaskService,
    ) { }

    // GET /tasks
    @Get()
    @ApiOperation({ summary: 'Lấy danh sách công việc' })
    @ApiResponse({
        status: 200,
        description: 'Lấy danh sách công việc thành công',
    })
    findAll(): Promise<Task[]> {
        return this.taskService.findAll();
    }

    // GET /tasks/:id
    @Get(':id')
    @ApiOperation({ summary: 'Lấy chi tiết công việc theo ID' })
    @ApiParam({
        name: 'id',
        description: 'ID công việc',
        example: '1',
    })
    @ApiResponse({
        status: 200,
        description: 'Lấy chi tiết công việc thành công',
    })
    @ApiResponse({
        status: 404,
        description: 'Không tìm thấy công việc',
    })
    findById(
        @Param('id') id: string,
    ): Promise<Task> {
        return this.taskService.findById(id);
    }

    // POST /tasks
    @Post()
    @ApiOperation({ summary: 'Tạo công việc mới' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                code: {
                    type: 'string',
                    example: 'TASK001',
                },
                companyId: {
                    type: 'string',
                    example: '1',
                },
                title: {
                    type: 'string',
                    example: 'Lắp đặt hệ thống điện',
                },
                description: {
                    type: 'string',
                    example: 'Lắp đặt hệ thống điện công trình',
                },
                skillId: {
                    type: 'number',
                    example: 1,
                },
                location: {
                    type: 'string',
                    example: 'TP. Hồ Chí Minh',
                },
                startDate: {
                    type: 'string',
                    example: '2026-11-01',
                },
                dueDate: {
                    type: 'string',
                    example: '2026-11-10',
                },
                priority: {
                    type: 'string',
                    example: 'HIGH',
                },
            },
            required: ['code', 'companyId', 'title'],
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Tạo công việc thành công',
    })
    @ApiResponse({
        status: 400,
        description: 'Dữ liệu không hợp lệ',
    })
    @ApiResponse({
        status: 409,
        description: 'Mã công việc đã tồn tại',
    })
    create(
        @Body() data: CreateTaskDto,
    ): Promise<Task> {
        return this.taskService.create(data);
    }

    // PATCH /tasks/:id
    @Patch(':id')
    @ApiOperation({ summary: 'Cập nhật thông tin công việc' })
    @ApiParam({
        name: 'id',
        description: 'ID công việc cần cập nhật',
        example: '1',
    })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                title: {
                    type: 'string',
                    example: 'Lắp đặt hệ thống điện mới',
                },
                description: {
                    type: 'string',
                    example: 'Cập nhật mô tả công việc',
                },
                location: {
                    type: 'string',
                    example: 'Bình Tân, TP. Hồ Chí Minh',
                },
                priority: {
                    type: 'string',
                    example: 'HIGH',
                },
                startDate: {
                    type: 'string',
                    example: '2026-11-02',
                },
                dueDate: {
                    type: 'string',
                    example: '2026-11-12',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Cập nhật công việc thành công',
    })
    @ApiResponse({
        status: 404,
        description: 'Không tìm thấy công việc',
    })
    update(
        @Param('id') id: string,
        @Body() data: UpdateTaskDto,
    ): Promise<Task> {
        return this.taskService.update(id, data);
    }

    // DELETE /tasks/:id
    @Delete(':id')
    @ApiOperation({ summary: 'Xóa công việc (xóa mềm)' })
    @ApiParam({
        name: 'id',
        description: 'ID công việc cần xóa',
        example: '1',
    })
    @ApiResponse({
        status: 200,
        description: 'Xóa công việc thành công',
    })
    @ApiResponse({
        status: 404,
        description: 'Không tìm thấy công việc',
    })
    delete(
        @Param('id') id: string,
    ): Promise<{ message: string }> {
        return this.taskService.delete(id);
    }
}
