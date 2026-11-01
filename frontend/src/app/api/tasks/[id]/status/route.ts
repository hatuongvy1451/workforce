import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

type RouteContext = {
    params: Promise<{ id: string }>;
};

export async function PATCH(
    req: NextRequest,
    context: RouteContext,
) {
    const { id } = await context.params;
    const body = await req.json().catch(() => null);

    if (!body) {
        return NextResponse.json(
            { message: 'Dữ liệu không hợp lệ' },
            { status: 400 },
        );
    }

    const result = await requestApi(`/tasks/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body,
    });

    return NextResponse.json(result.data, {
        status: result.status,
    });
}