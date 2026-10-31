import { NextResponse } from 'next/server';
import { requestApi } from '@/lib/api';

export async function GET() {
  const result = await requestApi('/service-types');

  return NextResponse.json(result.data, {
    status: result.status,
  });
}