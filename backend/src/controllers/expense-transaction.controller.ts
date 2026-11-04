import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    Req,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';

import {
    ApiTags,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiBody,
    ApiBearerAuth,
} from '@nestjs/swagger';

import { Request } from 'express';

import { ExpenseTransactionService } from '../services/expense-transaction.service';

import { CreateExpenseTransactionDto } from '../dto/expense-transaction/create-expense-transaction.dto';

import { UpdateExpenseTransactionDto } from '../dto/expense-transaction/update-expense-transaction.dto';

@ApiTags('Expense Transactions - Khoản chi công việc')
@ApiBearerAuth()
@Controller('expense-transactions')
export class ExpenseTransactionController {
    constructor(
        private readonly expenseService: ExpenseTransactionService,
    ) { }

    // GET /expense-transactions
    // GET /expense-transactions?taskId=1
    @Get()
    @ApiOperation({
        summary: 'Lấy danh sách khoản chi',
    })
    @ApiQuery({
        name: 'taskId',
        required: false,
        type: String,
    })
    getExpenses(
        @Query('taskId') taskId?: string,
    ) {
        return this.expenseService.getExpenses(taskId);
    }

    // GET /expense-transactions/:id
    @Get(':id')
    @ApiOperation({
        summary: 'Lấy chi tiết khoản chi',
    })
    @ApiParam({
        name: 'id',
        type: String,
    })
    getExpenseById(
        @Param('id') id: string,
    ) {
        return this.expenseService.getExpenseById(id);
    }

    // POST /expense-transactions
    @Post()
    @ApiOperation({
        summary: 'Tạo khoản chi',
    })
    @ApiBody({
        type: CreateExpenseTransactionDto,
    })
    createExpense(
        @Body() dto: CreateExpenseTransactionDto,
        @Req() req: Request,
    ) {
        const userId = (req as any).user?.id;

        return this.expenseService.createExpense(
            dto,
            userId ? String(userId) : undefined,
        );
    }

    // PATCH /expense-transactions/:id
    @Patch(':id')
    @ApiOperation({
        summary: 'Cập nhật khoản chi',
    })
    updateExpense(
        @Param('id') id: string,
        @Body() dto: UpdateExpenseTransactionDto,
    ) {
        return this.expenseService.updateExpense(id, dto);
    }

    // DELETE /expense-transactions/:id
    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Xóa mềm khoản chi',
    })
    deleteExpense(
        @Param('id') id: string,
    ) {
        return this.expenseService.deleteExpense(id);
    }
}