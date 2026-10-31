import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsArray,
    IsIn,
    IsNotEmpty,
    IsOptional,
    IsString,
    ArrayUnique,
    ValidateIf,
    Matches,
} from 'class-validator';

import { LoginDto } from './login.dto';
import { Role } from '../../common/enums/role.enum';

export class RegisterDto extends LoginDto {
    @ApiProperty({
        description: 'Vai trò tài khoản',
        enum: [Role.OWNER, Role.WORKER],
        example: Role.OWNER,
    })
    @IsIn([Role.OWNER, Role.WORKER], {
        message: 'Vai trò đăng ký không hợp lệ',
    })
    role: Role;

    @ApiPropertyOptional({
        description: 'Họ tên người lao động',
        example: 'Nguyễn Văn An',
    })
    @IsOptional()
    @IsString()
    @IsNotEmpty({ message: 'Họ tên không được để trống' })
    fullName?: string;

    @ApiPropertyOptional({
        description: 'Số điện thoại gồm 10 chữ số',
        example: '0901234567',
    })
    @ValidateIf((o) => o.role === Role.WORKER)
    @IsString({ message: 'Số điện thoại phải là chuỗi' })
    @IsNotEmpty({ message: 'Số điện thoại là bắt buộc' })
    @Matches(/^\d{10}$/, {
        message: 'Số điện thoại phải gồm đúng 10 chữ số',
    })
    phone?: string;
    
    @ApiPropertyOptional({
        description: 'Khu vực làm việc/sinh sống',
        example: 'Bình Tân, TP.HCM',
    })
    @IsOptional()
    @IsString()
    area?: string;

    @ApiPropertyOptional({
        description: 'Danh sách ID chuyên môn/kỹ năng',
        example: ['1', '2'],
        type: [String],
    })
    @IsOptional()
    @IsArray({ message: 'Danh sách chuyên môn phải là một mảng' })
    @ArrayUnique({ message: 'Không được chọn chuyên môn trùng lặp' })
    skillIds?: string[];
}