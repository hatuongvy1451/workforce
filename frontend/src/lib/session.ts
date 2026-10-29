import { NextResponse } from 'next/server';

export const TOKEN_COOKIE = 'token';

export function attachToken(res: NextResponse, token: string) {
  res.cookies.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60, // khớp JWT_EXPIRES_IN_SECONDS=3600 của backend
  });
}

export function clearToken(res: NextResponse) {
  res.cookies.delete(TOKEN_COOKIE);
}