import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateTaskStatusDto {
    @IsIn(['UNASSIGNED', 'OPEN', 'ACCEPTED', 'REJECTED', 'CLOSED'])
    status: 'UNASSIGNED' | 'OPEN' | 'ACCEPTED' | 'REJECTED' | 'CLOSED';

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    reason?: string;

    // @IsOptional()
    // @IsString()
    // content?: string;
}