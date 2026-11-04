import { PartialType } from '@nestjs/swagger';
import { CreateExpenseTransactionDto } from './create-expense-transaction.dto';

export class UpdateExpenseTransactionDto extends PartialType(
    CreateExpenseTransactionDto,
) { }