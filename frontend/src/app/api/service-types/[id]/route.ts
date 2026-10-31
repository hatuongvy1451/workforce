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

  const result = await requestApi(`/service-types/${encodeURIComponent(id)}`);

  return NextResponse.json(result.data, {
    status: result.status,
  });
}