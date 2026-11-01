import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class ChangePasswordDto {
    @ApiProperty({ example: 'currentPassword123' })
    @IsNotEmpty({ message: 'Mật khẩu hiện tại là bắt buộc' })
    @IsString({ message: 'Mật khẩu hiện tại phải là một chuỗi' })
    currentPassword: string;


    @ApiProperty({ example: 'newPassword123' })
    @IsNotEmpty({ message: 'Mật khẩu mới là bắt buộc' })
    @IsString({ message: 'Mật khẩu mới phải là một chuỗi' })
    @MinLength(8, { message: 'Mật khẩu mới phải có ít nhất 8 ký tự' })
    @MaxLength(72, { message: 'Mật khẩu mới tối đa 72 ký tự' })
    @Matches(/^\S+$/, { message: 'Mật khẩu mới không được chứa khoảng trắng' })
    @Matches(/[A-Z]/, { message: 'Mật khẩu mới phải có ít nhất 1 chữ cái viết hoa' })
    @Matches(/[a-z]/, { message: 'Mật khẩu mới phải có ít nhất 1 chữ cái viết thường' })
    @Matches(/\d/, { message: 'Mật khẩu mới phải có ít nhất 1 chữ số' })
    newPassword: string;
}