import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

export async function POST(req: NextRequest) {
    const body = await req.json();

    const result = await requestApi('/workers/register-worker', {
        method: 'POST',
        body,
        auth: false,
    });

    return NextResponse.json(result.data, {
        status: result.status,
    });
}