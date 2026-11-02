import {
    IsNotEmpty,
    IsString,
    IsOptional,
    IsInt,
    IsDateString,
    IsIn,
    MaxLength,
} from 'class-validator';

import { Type } from 'class-transformer';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTaskDto {
    @ApiProperty({
        example: 'TASK001',
        description: 'Mã công việc',
    })
    @IsString()
    @IsNotEmpty({ message: 'Mã công việc không được để trống' })
    @MaxLength(50)
    code: string;

    @ApiPropertyOptional({
        example: '1',
        description: 'ID doanh nghiệp',
    })
    @IsOptional()
    @IsString()
    companyId?: string | null;

    @ApiProperty({
        example: 'Lắp đặt hệ thống điện',
        description: 'Tên công việc',
    })
    @IsString()
    @IsNotEmpty({ message: 'Tên công việc không được để trống' })
    @MaxLength(255)
    title: string;

    @ApiPropertyOptional({
        example: 'Lắp đặt và kiểm tra hệ thống điện công trình',
    })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({
        example: 1,
        description: 'ID kỹ năng yêu cầu',
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    skillId?: number;

    @ApiPropertyOptional({
        example: 'TP. Hồ Chí Minh',
    })
    @IsOptional()
    @IsString()
    location?: string;

    @ApiPropertyOptional({
        example: '2026-11-01',
    })
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @ApiPropertyOptional({
        example: '2026-11-10',
    })
    @IsOptional()
    @IsDateString()
    dueDate?: string;

    @ApiPropertyOptional({
        example: 'NORMAL',
        enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
    })
    @IsOptional()
    @IsIn(['LOW', 'NORMAL', 'HIGH', 'URGENT'])
    priority?: string;

    @ApiPropertyOptional({
        example: '1',
        description: 'ID người phụ trách (có thể bỏ trống khi chưa phân công)',
    })
    @IsOptional()
    @IsString()
    @IsNotEmpty({ message: 'ID người phụ trách không được để trống' })
    workerId?: string;

    @ApiPropertyOptional({
        description: 'ID loại dịch vụ',
        example: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    serviceTypeId?: number;
}
