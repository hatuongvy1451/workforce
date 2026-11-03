import {
  IsDateString,
  IsNotEmpty,
  IsNumberString,
  IsString,
  Matches,
} from 'class-validator';

export class CreateSubscriptionInvoiceDto {
  @IsString({ message: 'Mã đăng ký dịch vụ phải là chuỗi' })
  @IsNotEmpty({ message: 'Vui lòng chọn đăng ký dịch vụ' })
  @Matches(/^[1-9]\d*$/, {
    message: 'Mã đăng ký dịch vụ không hợp lệ',
  })
  subscriptionId: string;

  @IsDateString(
    {},
    { message: 'Ngày bắt đầu kỳ hóa đơn không hợp lệ' },
  )
  @IsNotEmpty({ message: 'Vui lòng chọn ngày bắt đầu kỳ hóa đơn' })
  billingPeriodStart: string;

  @IsDateString(
    {},
    { message: 'Ngày kết thúc kỳ hóa đơn không hợp lệ' },
  )
  @IsNotEmpty({ message: 'Vui lòng chọn ngày kết thúc kỳ hóa đơn' })
  billingPeriodEnd: string;

  @IsNotEmpty({ message: 'Vui lòng nhập tổng tiền cần thanh toán' })
  @IsNumberString(
    {},
    { message: 'Tổng tiền phải là số nguyên hợp lệ' },
  )
  @Matches(/^\d+$/, {
    message: 'Tổng tiền phải là số nguyên không âm',
  })
  amountDue: string;

  @IsDateString(
    {},
    { message: 'Hạn thanh toán không hợp lệ' },
  )
  @IsNotEmpty({ message: 'Vui lòng chọn hạn thanh toán' })
  dueDate: string;
}