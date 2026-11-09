import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  NotFoundException,
} from '@nestjs/common';

import {
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { ServiceTypeService } from '../services/service-type.service';

@ApiTags('Service Types - Loại dịch vụ')
@Controller('service-types')
export class ServiceTypeController {
  constructor(
    private readonly serviceTypeService: ServiceTypeService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Lấy danh sách loại dịch vụ',
    description: 'Lấy tất cả loại dịch vụ đang hoạt động.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lấy danh sách loại dịch vụ thành công.',
  })
  findAll() {
    return this.serviceTypeService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Lấy thông tin loại dịch vụ theo ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'ID của loại dịch vụ',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Lấy thông tin loại dịch vụ thành công.',
  })
  @ApiResponse({
    status: 404,
    description: 'Không tìm thấy loại dịch vụ.',
  })
  async findById(@Param('id', ParseIntPipe) id: number) {
    const serviceType = await this.serviceTypeService.findById(id);

    if (!serviceType) {
      throw new NotFoundException('Không tìm thấy loại dịch vụ');
    }

    return serviceType;
  }
}