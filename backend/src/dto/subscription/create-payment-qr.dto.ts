import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
} from 'class-validator';

export class CreatePaymentQrDto {
  @IsString()
  @IsNotEmpty({ message: 'Số tiền không được để trống' })
  @Matches(/^[1-9]\d{0,17}$/, {
    message: 'Số tiền phải là số nguyên dương, tối đa 18 chữ số',
  })
  amount: string;

  @IsEmail({}, {
    message: 'Email người nhận không hợp lệ',
  })
  recipientEmail: string;
}