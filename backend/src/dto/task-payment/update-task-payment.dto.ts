import { PartialType } from '@nestjs/swagger';
import { CreateTaskPaymentDto } from './create-task-payment.dto';

export class UpdateTaskPaymentDto extends PartialType(
    CreateTaskPaymentDto,
) { }