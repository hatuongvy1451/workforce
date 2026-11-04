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

import {
    ApiProperty,
    ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateExpenseTransactionDto {
    @ApiProperty({ example: 1 })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    taskId: number;

    @ApiProperty({ example: 'EXP001' })
    @IsString()
    @MaxLength(100)
    code: string;

    @ApiProperty({
        enum: [
            'MATERIAL',
            'LABOR',
            'TRANSPORT',
            'EQUIPMENT',
            'OTHER',
        ],
        example: 'MATERIAL',
    })
    @IsIn([
        'MATERIAL',
        'LABOR',
        'TRANSPORT',
        'EQUIPMENT',
        'OTHER',
    ])
    category:
        | 'MATERIAL'
        | 'LABOR'
        | 'TRANSPORT'
        | 'EQUIPMENT'
        | 'OTHER';

    @ApiProperty({ example: 'Mua dây điện' })
    @IsString()
    @MaxLength(255)
    title: string;

    @ApiProperty({ example: 500000 })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    amount: number;

    @ApiPropertyOptional({
        enum: ['CASH', 'BANK_TRANSFER', 'OTHER'],
    })
    @IsOptional()
    @IsIn(['CASH', 'BANK_TRANSFER', 'OTHER'])
    paymentMethod?: 'CASH' | 'BANK_TRANSFER' | 'OTHER';

    @ApiPropertyOptional({ example: 'FT20261104001' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    transactionCode?: string;

    @ApiPropertyOptional({
        example: 'Chi phí mua vật tư thi công',
    })
    @IsOptional()
    @IsString()
    note?: string;

    @ApiPropertyOptional({
        example: '2026-11-04T10:00:00+07:00',
    })
    @IsOptional()
    @IsDateString()
    paidAt?: string;
}