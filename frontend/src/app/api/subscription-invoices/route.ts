import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams.toString();

    const endpoint = searchParams
        ? `/subscription-invoices?${searchParams}`
        : '/subscription-invoices';

    const result = await requestApi(endpoint);

    return NextResponse.json(result.data, {
        status: result.status,
    });
}