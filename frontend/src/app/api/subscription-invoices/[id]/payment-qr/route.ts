import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(
  req: NextRequest,
  { params }: Context,
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const result = await requestApi(
      `/subscription-invoices/${encodeURIComponent(id)}/payment-qr`,
      {
        method: 'POST',
        body,
      },
    );

    return NextResponse.json(result.data, {
      status: result.status,
    });
  } catch {
    return NextResponse.json(
      { message: 'Không thể tạo mã QR thanh toán' },
      { status: 500 },
    );
  }
}