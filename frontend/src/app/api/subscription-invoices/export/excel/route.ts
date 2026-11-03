import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { API_URL } from '@/lib/api';
import { TOKEN_COOKIE } from '@/lib/session';

export async function GET(req: NextRequest) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(TOKEN_COOKIE)?.value;

        if (!token) {
            return NextResponse.json(
                { message: 'Bạn chưa đăng nhập' },
                { status: 401 },
            );
        }

        // Giữ nguyên các bộ lọc từ frontend, không truyền page/limit.
        const params = new URLSearchParams(req.nextUrl.searchParams);

        params.delete('page');
        params.delete('limit');

        const backendUrl =
            `${API_URL}/subscription-invoices/export/excel` +
            (params.toString() ? `?${params.toString()}` : '');

        const backendRes = await fetch(backendUrl, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: 'no-store',
        });

        if (!backendRes.ok) {
            const errorData = await backendRes.json().catch(() => null);

            return NextResponse.json(
                {
                    message:
                        errorData?.message ?? 'Không thể xuất file Excel',
                },
                { status: backendRes.status },
            );
        }

        const fileBuffer = await backendRes.arrayBuffer();

        return new NextResponse(fileBuffer, {
            status: 200,
            headers: {
                'Content-Type':
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition':
                    'attachment; filename="subscription-payments.xlsx"',
                'Cache-Control': 'no-store',
            },
        });
    } catch (error) {
        console.error('Export subscription invoices error:', error);

        return NextResponse.json(
            { message: 'Không thể kết nối máy chủ để xuất Excel' },
            { status: 502 },
        );
    }
}