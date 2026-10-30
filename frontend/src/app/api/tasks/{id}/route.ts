import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _req: NextRequest,
  { params }: Context,
) {
  const { id } = await params;

  const result = await requestApi(`/tasks/${encodeURIComponent(id)}`);

  return NextResponse.json(result.data, {
    status: result.status,
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: Context,
) {
  const { id } = await params;
  const body = await req.json().catch(() => null);

  if (!body) {
    return NextResponse.json(
      { message: 'Dữ liệu không hợp lệ' },
      { status: 400 },
    );
  }

  const result = await requestApi(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body,
  });

  return NextResponse.json(result.data, {
    status: result.status,
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: Context,
) {
  const { id } = await params;

  const result = await requestApi(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  return NextResponse.json(result.data, {
    status: result.status,
  });
}
