import {
    IsOptional,
    IsString,
    IsIn,
    IsInt,
    Min,
    IsDateString,
    Matches,
} from 'class-validator';
import { Type } from 'class-transformer';

export class QuerySubscriptionInvoiceDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsString()
    planName?: string;

    @IsOptional()
    @IsIn(['UNPAID', 'PARTIAL', 'PAID', 'OVERDUE'])
    status?: string;

    @IsOptional()
    @IsString()
    billingMonth?: string;

    @IsOptional()
    @Matches(/^\d+$/)
    amountDueMin?: string;

    @IsOptional()
    @Matches(/^\d+$/)
    amountDueMax?: string;

    @IsOptional()
    @Matches(/^\d+$/)
    amountPaidMin?: string;

    @IsOptional()
    @Matches(/^\d+$/)
    amountPaidMax?: string;

    @IsOptional()
    @IsDateString()
    dueDateFrom?: string;

    @IsOptional()
    @IsDateString()
    dueDateTo?: string;

    @IsOptional()
    @IsDateString()
    periodStartFrom?: string;

    @IsOptional()
    @IsDateString()
    periodStartTo?: string;

    @IsOptional()
    @IsDateString()
    createdFrom?: string;

    @IsOptional()
    @IsDateString()
    createdTo?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit = 10;
}