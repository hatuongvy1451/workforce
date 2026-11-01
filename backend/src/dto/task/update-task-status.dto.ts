import { IsIn } from 'class-validator';

export class UpdateTaskStatusDto {
    @IsIn(['OPEN', 'ACCEPTED', 'REJECTED', 'CLOSED'])
    status: 'OPEN' | 'ACCEPTED' | 'REJECTED' | 'CLOSED';
}