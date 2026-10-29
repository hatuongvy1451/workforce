import { NextResponse } from 'next/server';
import { callApi, errorMessage } from '@/lib/api';
import { attachToken } from '@/lib/session';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ message: 'Dữ liệu không hợp lệ' }, { status: 400 });

  const { email, password } = body;
  const result = await callApi('/auth/login', { email, password });
  if (!result.ok) {
    return NextResponse.json({ message: errorMessage(result.data) }, { status: result.status });
  }

  const res = NextResponse.json({ user: result.data.user });
  attachToken(res, result.data.accessToken);
  return res;
}