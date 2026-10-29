import { NextResponse } from 'next/server';
import { callApi, errorMessage } from '@/lib/api';
import { attachToken } from '@/lib/session';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ message: 'Dữ liệu không hợp lệ' }, { status: 400 });

  const { email, password, role } = body;
  const registered = await callApi('/auth/register', { email, password, role });
  if (!registered.ok) {
    return NextResponse.json({ message: errorMessage(registered.data) }, { status: registered.status });
  }

  const login = await callApi('/auth/login', { email, password });
  if (!login.ok) {
    return NextResponse.json({ message: errorMessage(login.data) }, { status: login.status });
  }

  const res = NextResponse.json({ user: login.data.user }, { status: 201 });
  attachToken(res, login.data.accessToken);
  return res;
}