import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

export async function GET() {
  const result = await requestApi('/workers');

  return NextResponse.json(result.data, {
    status: result.status,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (!body) {
    return NextResponse.json(
      { message: 'Dữ liệu không hợp lệ' },
      { status: 400 },
    );
  }

  const result = await requestApi('/workers', {
    method: 'POST',
    body,
  });

  return NextResponse.json(result.data, {
    status: result.status,
  });
}
