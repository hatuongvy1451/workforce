import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Req,
} from '@nestjs/common';

import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiBody,
    ApiOkResponse,
    ApiBearerAuth,
} from '@nestjs/swagger';

import { TaskService } from '../services/task.service';
import { Task } from '../entities/task.entity';
import { CreateTaskDto } from '../dto/task/create-task.dto';
import { UpdateTaskDto } from '../dto/task/update-task.dto';
import { UpdateTaskStatusDto } from '../dto/task/update-task-status.dto';

@ApiTags('Tasks - Quản lý công việc')
@ApiBearerAuth()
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

    // GET /tasks/my-tasks
    @Get('my-tasks')
    @ApiOperation({
        summary: 'Lấy công việc của người lao động đang đăng nhập',
    })
    @ApiOkResponse({
        description: 'Lấy danh sách công việc của tài khoản hiện tại thành công.',
    })
    findMyTasks(@Req() req: any) {
        return this.taskService.findMyTasks(req.user.sub);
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
    @ApiBody({ type: CreateTaskDto })
    @ApiResponse({
        status: 201,
        description: 'Tạo công việc thành công',
    })
    @ApiResponse({
        status: 400,
        description: 'Dữ liệu không hợp lệ',
    })
    @ApiResponse({
        status: 404,
        description: 'Không tìm thấy người phụ trách',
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
    @ApiOperation({
        summary: 'Cập nhật thông tin công việc và người phụ trách',
    })
    @ApiParam({
        name: 'id',
        description: 'ID công việc cần cập nhật',
        example: '1',
    })
    @ApiBody({ type: UpdateTaskDto })
    @ApiResponse({
        status: 200,
        description: 'Cập nhật công việc thành công',
    })
    @ApiResponse({
        status: 400,
        description: 'Dữ liệu không hợp lệ',
    })
    @ApiResponse({
        status: 404,
        description: 'Không tìm thấy công việc hoặc người phụ trách',
    })
    update(
        @Param('id') id: string,
        @Body() data: UpdateTaskDto,
    ): Promise<Task> {
        return this.taskService.update(id, data);
    }

    // DELETE /tasks/:id
    @Delete(':id')
    @ApiOperation({
        summary: 'Xóa công việc',
    })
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

    // PATCH /tasks/:id/status
    @Patch(':id/status')
    @ApiOperation({
        summary: 'Cập nhật trạng thái công việc',
    })
    @ApiParam({
        name: 'id',
        description: 'ID công việc cần cập nhật',
        example: '1',
    })
    @ApiBody({ type: UpdateTaskStatusDto })
    @ApiResponse({
        status: 200,
        description: 'Cập nhật trạng thái công việc thành công',
    })
    @ApiResponse({
        status: 400,
        description: 'Dữ liệu không hợp lệ',
    })
    @ApiResponse({
        status: 404,
        description: 'Không tìm thấy công việc',
    })
    updateStatus(
        @Param('id') id: string,
        @Body() data: UpdateTaskStatusDto,
    ): Promise<Task> {
        return this.taskService.updateStatus(id, data.status, data.reason);
    }
}
