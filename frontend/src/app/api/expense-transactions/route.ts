import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

export async function GET(req: NextRequest) {
    try {
        const taskId = req.nextUrl.searchParams.get('taskId');

        const query = taskId
            ? `?taskId=${encodeURIComponent(taskId)}`
            : '';

        const result = await requestApi(
            `/expense-transactions${query}`,
        );

        return NextResponse.json(result, {
            status: result.status,
        });
    } catch (error) {
        return NextResponse.json(
            {
                ok: false,
                status: 500,
                data: {
                    message: error instanceof Error
                        ? error.message
                        : 'Không thể lấy danh sách khoản chi',
                },
            },
            { status: 500 },
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const result = await requestApi('/expense-transactions', {
            method: 'POST',
            body,
        });

        return NextResponse.json(result, {
            status: result.status,
        });
    } catch (error) {
        return NextResponse.json(
            {
                ok: false,
                status: 500,
                data: {
                    message: error instanceof Error
                        ? error.message
                        : 'Không thể tạo khoản chi',
                },
            },
            { status: 500 },
        );
    }
}