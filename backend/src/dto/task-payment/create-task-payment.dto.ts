import {
    IsInt,
    IsNumber,
    IsOptional,
    IsString,
    IsIn,
    IsDateString,
    Min,
    MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTaskPaymentDto {
    @ApiProperty({ example: 1 })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    taskId: number;

    @ApiProperty({ example: 5000000 })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    amount: number;

    @ApiPropertyOptional({ example: 'Nguyễn Văn A' })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    payerName?: string;

    @ApiPropertyOptional({ example: '0123456789 - Vietcombank' })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    payerReference?: string;

    @ApiPropertyOptional({ enum: ['CASH', 'BANK_TRANSFER', 'OTHER'] })
    @IsOptional()
    @IsIn(['CASH', 'BANK_TRANSFER', 'OTHER'])
    paymentMethod?: 'CASH' | 'BANK_TRANSFER' | 'OTHER';

    @ApiPropertyOptional({ example: 'FT20261104001' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    transactionCode?: string;

    @ApiPropertyOptional({ example: 'Khách thanh toán đợt 1' })
    @IsOptional()
    @IsString()
    note?: string;

    @ApiPropertyOptional({ example: '2026-11-04T10:00:00+07:00' })
    @IsOptional()
    @IsDateString()
    paidAt?: string;
}