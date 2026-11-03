import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _req: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  const result = await requestApi(`/subscription-invoices/${encodeURIComponent(id)}`);

  return NextResponse.json(result.data, {
    status: result.status,
  });
}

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

  const result = await requestApi(`/subscription-invoices/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body,
  });

  return NextResponse.json(result.data, {
    status: result.status,
  });
}

export async function DELETE(
  _req: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  const result = await requestApi(`/subscription-invoices/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  return NextResponse.json(result.data, {
    status: result.status,
  });
}