import {
  IsOptional,
  IsString,
  IsIn,
  IsDateString,
  IsNotEmpty,
  Matches,
} from 'class-validator';

export class RecordPaymentDto {
  @IsString()
  @IsNotEmpty({ message: 'Số tiền thanh toán không được để trống' })
  @Matches(/^(?=.*[1-9])\d{1,18}$/, {
    message: 'Số tiền phải là số nguyên dương, tối đa 18 chữ số',
  })
  amount: string;

  // Người thực tế chuyển tiền, có thể khác doanh nghiệp
  @IsOptional()
  @IsString()
  payerName?: string;

  @IsOptional()
  @IsString()
  payerReference?: string;

  @IsOptional()
  @IsIn(['CASH', 'BANK_TRANSFER', 'OTHER'])
  paymentMethod?: 'CASH' | 'BANK_TRANSFER' | 'OTHER';

  @IsOptional()
  @IsString()
  transactionCode?: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsDateString()
  paidAt?: string;
}