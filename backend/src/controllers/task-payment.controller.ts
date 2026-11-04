import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Request } from 'express';

import { TaskPaymentService } from '../services/task-payment.service';
import { CreateTaskPaymentDto } from '../dto/task-payment/create-task-payment.dto';
import { UpdateTaskPaymentDto } from '../dto/task-payment/update-task-payment.dto';

@ApiTags('Task Payments - Khoản thu chi từ công việc + thu định kỳ hóa đơn của doanh nghiệp')
@ApiBearerAuth()
@Controller('task-payments')
export class TaskPaymentController {
  constructor(
    private readonly taskPaymentService: TaskPaymentService,
  ) {}

  // =====================================================
  // GET /task-payments
  // GET /task-payments?taskId=1
  // =====================================================
  @Get()
  @ApiOperation({
    summary: 'Lấy danh sách giao dịch thu từ công việc',
    description:
      'Có thể truyền taskId để lọc giao dịch thu của một công việc cụ thể.',
  })
  @ApiQuery({
    name: 'taskId',
    required: false,
    type: String,
    example: '1',
    description: 'ID công việc cần lọc',
  })
  @ApiResponse({
    status: 200,
    description: 'Lấy danh sách giao dịch thu thành công',
  })
  getTaskPayments(
    @Query('taskId') taskId?: string,
  ) {
    return this.taskPaymentService.getTaskPayments(taskId);
  }

  // =====================================================
  // GET /task-payments/:id
  // =====================================================
  @Get(':id')
  @ApiOperation({
    summary: 'Lấy chi tiết giao dịch thu',
  })
  @ApiParam({
    name: 'id',
    type: String,
    example: '1',
    description: 'ID giao dịch thu',
  })
  @ApiResponse({
    status: 200,
    description: 'Lấy chi tiết giao dịch thành công',
  })
  @ApiResponse({
    status: 404,
    description: 'Không tìm thấy giao dịch thu',
  })
  getTaskPaymentById(
    @Param('id') id: string,
  ) {
    return this.taskPaymentService.getTaskPaymentById(id);
  }

  // =====================================================
  // POST /task-payments
  // =====================================================
  @Post()
  @ApiOperation({
    summary: 'Tạo giao dịch thu từ công việc',
    description:
      'Ghi nhận một lần thanh toán của khách hàng cho công việc.',
  })
  @ApiBody({
    type: CreateTaskPaymentDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Tạo giao dịch thu thành công',
  })
  @ApiResponse({
    status: 400,
    description: 'Dữ liệu không hợp lệ hoặc số tiền không lớn hơn 0',
  })
  @ApiResponse({
    status: 404,
    description: 'Công việc không tồn tại',
  })
  createTaskPayment(
    @Body() dto: CreateTaskPaymentDto,
    @Req() req: Request,
  ) {
    // Điều chỉnh theo cấu trúc payload JWT của dự án.
    const userId = (req as any).user?.id;

    return this.taskPaymentService.createTaskPayment(
      dto,
      userId ? String(userId) : undefined,
    );
  }

  // =====================================================
  // PATCH /task-payments/:id
  // =====================================================
  @Patch(':id')
  @ApiOperation({
    summary: 'Cập nhật giao dịch thu',
  })
  @ApiParam({
    name: 'id',
    type: String,
    example: '1',
    description: 'ID giao dịch thu cần cập nhật',
  })
  @ApiBody({
    type: UpdateTaskPaymentDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Cập nhật giao dịch thu thành công',
  })
  @ApiResponse({
    status: 400,
    description: 'Dữ liệu cập nhật không hợp lệ',
  })
  @ApiResponse({
    status: 404,
    description: 'Không tìm thấy giao dịch hoặc công việc',
  })
  updateTaskPayment(
    @Param('id') id: string,
    @Body() dto: UpdateTaskPaymentDto,
  ) {
    return this.taskPaymentService.updateTaskPayment(id, dto);
  }

  // =====================================================
  // DELETE /task-payments/:id
  // =====================================================
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Xóa giao dịch thu',
  })
  @ApiParam({
    name: 'id',
    type: String,
    example: '1',
    description: 'ID giao dịch thu cần xóa',
  })
  @ApiResponse({
    status: 200,
    description: 'Xóa giao dịch thu thành công',
    schema: {
      example: {
        message: 'Xóa giao dịch thu thành công',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Không tìm thấy giao dịch thu',
  })
  deleteTaskPayment(
    @Param('id') id: string,
  ) {
    return this.taskPaymentService.deleteTaskPayment(id);
  }
}