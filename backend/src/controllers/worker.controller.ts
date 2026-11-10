import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { WorkerService } from '../services/worker.service';
import { CreateWorkerDto } from '../dto/worker/create-worker.dto';
import { UpdateWorkerDto } from '../dto/worker/update-worker.dto';
import { Public } from '../common/decorators/public.decorator';

// // Điều chỉnh đường dẫn theo cấu trúc AuthModule của dự án
// import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('Workers - Quản lý người lao động')
@ApiBearerAuth()
// @UseGuards(JwtAuthGuard)
@Controller('workers')
export class WorkerController {
  constructor(
    private readonly workerService: WorkerService,
  ) { }

  // Lấy danh sách người lao động
  @Get()
  @ApiOperation({
    summary: 'Lấy danh sách người lao động',
  })
  @ApiResponse({
    status: 200,
    description: 'Lấy danh sách thành công',
  })
  @ApiResponse({
    status: 401,
    description: 'Chưa đăng nhập hoặc token không hợp lệ',
  })
  findAll() {
    return this.workerService.findAll();
  }

  @Get('by-user/:userId')
  @ApiOperation({
    summary: 'Lấy thông tin người lao động theo userId',
    description:
      'Lấy thông tin worker, tài khoản liên kết và danh sách chuyên môn theo ID tài khoản.',
  })
  @ApiParam({
    name: 'userId',
    description: 'ID tài khoản người lao động',
    example: '3',
  })
  @ApiOkResponse({
    description: 'Lấy thông tin người lao động thành công.',
  })
  @ApiNotFoundResponse({
    description: 'Không tìm thấy người lao động tương ứng với userId.',
  })
  @ApiUnauthorizedResponse({
    description: 'Chưa đăng nhập hoặc token không hợp lệ.',
  })
  async findByUserId(@Param('userId') userId: string) {
    const worker = await this.workerService.findByUserId(userId);

    if (!worker) {
      throw new NotFoundException(
        'Không tìm thấy người lao động tương ứng với userId',
      );
    }

    return worker;
  }

  // Lấy chi tiết người lao động
  @Get(':id')
  @ApiOperation({
    summary: 'Lấy thông tin người lao động theo ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID người lao động',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Lấy thông tin thành công',
  })
  @ApiResponse({
    status: 404,
    description: 'Không tìm thấy người lao động',
  })
  findById(@Param('id') id: string) {
    return this.workerService.findById(id);
  }

  // Thêm người lao động
  @Post()
  @ApiOperation({
    summary: 'Thêm người lao động mới',
  })
  @ApiResponse({
    status: 201,
    description: 'Thêm người lao động thành công',
  })
  @ApiResponse({
    status: 400,
    description: 'Dữ liệu không hợp lệ',
  })
  @ApiResponse({
    status: 409,
    description: 'Mã hoặc số điện thoại đã tồn tại',
  })
  create(@Body() data: CreateWorkerDto) {
    return this.workerService.create(data);
  }

  // Đăng ký tài khoản người lao động
  @Public()
  @Post('register-worker')
  @ApiOperation({
    summary: 'Đăng ký tài khoản người lao động mới',
  })
  @ApiResponse({
    status: 201,
    description: 'Đăng ký tài khoản người lao động thành công',
  })
  @ApiResponse({
    status: 400,
    description: 'Dữ liệu không hợp lệ',
  })
  @ApiResponse({
    status: 409,
    description: 'Mã hoặc số điện thoại đã tồn tại',
  })
  registerWorker(@Body() data: CreateWorkerDto) {
    return this.workerService.create(data);
  }

  // Cập nhật người lao động
  @Patch(':id')
  @ApiOperation({
    summary: 'Cập nhật thông tin người lao động',
  })
  @ApiParam({
    name: 'id',
    description: 'ID người lao động',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Cập nhật thành công',
  })
  @ApiResponse({
    status: 404,
    description: 'Không tìm thấy người lao động',
  })
  @ApiResponse({
    status: 409,
    description: 'Số điện thoại đã được sử dụng',
  })
  update(
    @Param('id') id: string,
    @Body() data: UpdateWorkerDto,
  ) {
    return this.workerService.update(id, data);
  }

  // Xóa người lao động
  @Delete(':id')
  @ApiOperation({
    summary: 'Xóa người lao động (xóa mềm)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID người lao động',
    example: '1',
  })
  @ApiResponse({
    status: 200,
    description: 'Xóa người lao động thành công',
  })
  @ApiResponse({
    status: 404,
    description: 'Không tìm thấy người lao động',
  })
  delete(@Param('id') id: string) {
    return this.workerService.delete(id);
  }
}