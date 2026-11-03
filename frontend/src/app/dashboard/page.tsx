import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import LogoutButton from '@/components/logout-button';
import DashboardWorkspace from '@/components/dashboard-workspace';
import WorkerDashboardWorkspace from '@/components/worker-dashboard-workspace';
import { API_URL } from '@/lib/api';
import { TOKEN_COOKIE } from '@/lib/session';

type UserRole = 'ADMIN' | 'OWNER' | 'WORKER' | 'ACCOUNTANT';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Quản trị viên',
  OWNER: 'Chủ doanh nghiệp',
  WORKER: 'Người lao động',
  ACCOUNTANT: 'Kế toán',
};

export const instant = false;

export default async function DashboardPage() {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;

  if (!token) {
    redirect('/login');
  }

  let user: {
    sub: string;
    email: string;
    role: UserRole;
  };

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      redirect('/login');
    }

    user = await res.json();
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'digest' in error &&
      typeof error.digest === 'string' &&
      error.digest.startsWith('NEXT_REDIRECT')
    ) {
      throw error;
    }

    console.error('Lỗi lấy thông tin user:', error);
    redirect('/login');
  }

  // Tài khoản WORKER sử dụng giao diện Thợ
  if (user.role === 'WORKER') {
    return (
      <WorkerDashboardWorkspace
        email={user.email}
        userId={user.sub}
        logoutButton={<LogoutButton />}
      />
    );
  }

  // Các vai trò còn lại sử dụng giao diện hiện tại
  return (
    <DashboardWorkspace
      email={user.email}
      role={user.role}
      roleLabel={ROLE_LABELS[user.role]}
      logoutButton={<LogoutButton />}
    />
  );
}
