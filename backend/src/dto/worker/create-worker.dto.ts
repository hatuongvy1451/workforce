import {
  IsOptional,
  IsString,
  IsIn,
  IsNumberString,
  Length,
  Matches,
  IsArray,
  IsInt,
  IsNotEmpty,
  MinLength,
  IsEmail,
  MaxLength,
  ArrayNotEmpty,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateWorkerDto {
  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumberString({}, { message: 'ID tài khoản không hợp lệ' })
  userId?: string | null;

  @ApiProperty({ example: 'Nguyễn Văn An' })
  @IsString()
  @Matches(/\S/, {
    message: 'Họ tên không được chỉ chứa khoảng trắng',
  })
  fullName: string;

  @ApiProperty({ example: '0901234567' })
  @IsString()
  @Matches(/^[0-9]{10}$/, {
    message: 'Số điện thoại phải có đúng 10 chữ số',
  })
  phone: string;

  @ApiPropertyOptional({ example: 'Quận Bình Tân' })
  @IsOptional()
  @IsString()
  area?: string | null;

  @ApiProperty({
    example: [1, 2],
    description: 'Danh sách ID chuyên môn của người lao động',
    type: [Number],
  })
  @IsArray()
  @ArrayNotEmpty({
    message: 'Vui lòng chọn ít nhất một chuyên môn',
  })
  @IsInt({
    each: true,
    message: 'ID chuyên môn phải là số nguyên',
  })
  skillIds: number[];

  @ApiPropertyOptional({ example: 'ACTIVE', enum: ['ACTIVE', 'SUSPENDED'] })
  @IsOptional()
  @IsIn(['ACTIVE', 'SUSPENDED'], {
    message: 'Trạng thái không hợp lệ',
  })
  status?: 'ACTIVE' | 'SUSPENDED';

  @ApiProperty({ description: 'Email của người lao động', example: 'worker@gmail.com' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsNotEmpty({ message: 'Email là bắt buộc' })
  @IsEmail({}, { message: 'Email phải là một địa chỉ email hợp lệ' })
  @MaxLength(254, { message: 'Email quá dài' })
  email: string;

  @ApiProperty({ description: 'Mật khẩu của người lao động', example: 'worker123' })
  @IsNotEmpty({ message: 'Mật khẩu là bắt buộc' })
  @IsString({ message: 'Mật khẩu phải là một chuỗi' })
  @MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
  @MaxLength(72, { message: 'Mật khẩu tối đa 72 ký tự' })
  @Matches(/^\S+$/, { message: 'Mật khẩu không được chứa khoảng trắng' })
  @Matches(/[A-Z]/, { message: 'Mật khẩu phải có ít nhất 1 chữ cái viết hoa' })
  @Matches(/[a-z]/, { message: 'Mật khẩu phải có ít nhất 1 chữ cái viết thường' })
  @Matches(/\d/, { message: 'Mật khẩu phải có ít nhất 1 chữ số' })
  password: string;
}