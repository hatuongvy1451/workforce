import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Matches, MinLength, MaxLength } from 'class-validator';

export class LoginDto {
    @ApiProperty({ description: 'Email của người dùng', example: 'admin@gmail.com' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
    @IsNotEmpty({ message: 'Email là bắt buộc' })
    @IsEmail({}, { message: 'Email phải là một địa chỉ email hợp lệ' })
    @MaxLength(254, { message: 'Email quá dài' })
    email: string;

    @ApiProperty({ description: 'Mật khẩu của người dùng', example: 'admin123' })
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
