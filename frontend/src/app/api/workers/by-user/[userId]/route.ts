import { NextRequest, NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

type RouteContext = {
  params: Promise<{ userId: string }>;
};

export async function GET(
  _req: NextRequest,
  context: RouteContext,
) {
  const { userId } = await context.params;

  const result = await requestApi(`/workers/by-user/${encodeURIComponent(userId)}`);

  return NextResponse.json(result.data, {
    status: result.status,
  });
}