import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsIn,
  IsNumberString,
  Length,
  Matches,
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
  @Matches(/\S/, {
    message: 'Họ tên không được chỉ chứa khoảng trắng',
  })
  fullName: string;

  @ApiProperty({ example: '0901234567' })
  @IsString()
  @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
  @Length(10, 10, {
    message: 'Số điện thoại phải có đúng 10 chữ số',
  })
  @Matches(/^[0-9]{10}$/, {
    message: 'Số điện thoại chỉ được chứa chữ số',
  })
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