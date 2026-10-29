import { NextResponse } from 'next/server';
import { clearToken } from '@/lib/session';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  clearToken(res);
  return res;
}