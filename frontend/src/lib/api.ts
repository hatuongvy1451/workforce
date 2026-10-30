import { cookies } from 'next/headers';
import { TOKEN_COOKIE } from '@/lib/session';

export const API_URL =
  process.env.API_URL ?? 'http://localhost:3000';

/**
 * Gọi backend không cần token.
 * Giữ lại để sử dụng cho đăng nhập.
 */
export async function callApi(path: string, body: unknown) {
  return requestApi(path, {
    method: 'POST',
    body,
    auth: false,
  });
}

/**
 * Hàm gọi API dùng chung.
 * Hỗ trợ GET, POST, PATCH, PUT, DELETE.
 * Tự động lấy access token từ HttpOnly cookie.
 */
export async function requestApi(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
    auth?: boolean;
  } = {},
) {
  const {
    method = 'GET',
    body,
    auth = true,
  } = options;

  try {
    const headers: HeadersInit = {};

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (auth) {
      const cookieStore = await cookies();
      const token = cookieStore.get(TOKEN_COOKIE)?.value;

      if (!token) {
        return {
          ok: false,
          status: 401,
          data: { message: 'Bạn chưa đăng nhập' },
        };
      }

      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });

    const data = await res.json().catch(() => ({}));

    return {
      ok: res.ok,
      status: res.status,
      data,
    };
  } catch {
    return {
      ok: false,
      status: 502,
      data: { message: 'Không kết nối được máy chủ' },
    };
  }
}

/**
 * Lấy thông báo lỗi từ NestJS.
 */
export function errorMessage(data: unknown): string {
  const message = (data as { message?: string | string[] })?.message;

  if (Array.isArray(message)) {
    return message.join('. ');
  }

  return message ?? 'Đã có lỗi xảy ra';
}
