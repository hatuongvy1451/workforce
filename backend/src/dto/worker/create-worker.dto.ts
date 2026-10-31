import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsPhoneNumber,
  IsIn,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWorkerDto {
  @ApiProperty({ example: 'NV001' })
  @IsString()
  @IsNotEmpty({ message: 'Mã người lao động không được để trống' })
  code: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumberString({}, { message: 'ID tài khoản không hợp lệ' })
  userId?: string | null;

  @ApiProperty({ example: 'Nguyễn Văn An' })
  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  fullName: string;

  @ApiProperty({ example: '0901234567' })
  @IsString()
  @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
  phone: string;

  @ApiPropertyOptional({ example: 'Quận Bình Tân' })
  @IsOptional()
  @IsString()
  area?: string | null;

  @ApiPropertyOptional({ example: 'ACTIVE', enum: ['ACTIVE', 'SUSPENDED'] })
  @IsOptional()
  @IsIn(['ACTIVE', 'SUSPENDED'], {
    message: 'Trạng thái không hợp lệ',
  })
  status?: string;
}