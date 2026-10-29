export const API_URL = process.env.API_URL ?? 'http://localhost:3000';

/** Gọi backend, trả về { status, data }. Không ném lỗi khi backend từ chối. */
export async function callApi(path: string, body: unknown) {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 502, data: { message: 'Không kết nối được máy chủ' } };
  }
}

/** Nest trả message là chuỗi hoặc mảng chuỗi (lỗi validate). */
export function errorMessage(data: unknown): string {
  const message = (data as { message?: string | string[] })?.message;
  if (Array.isArray(message)) return message.join('. ');
  return message ?? 'Đã có lỗi xảy ra';
}