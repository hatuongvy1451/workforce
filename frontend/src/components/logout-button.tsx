'use client';

import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Đăng xuất không thành công');
      }

      // Chuyển trang sau khi cookie đã được xóa
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      className="
        inline-flex w-full items-center justify-center gap-2
        rounded-lg border border-slate-300
        bg-white px-4 py-2.5
        text-sm font-medium text-slate-700
        transition duration-200
        hover:border-red-200 hover:bg-red-50 hover:text-red-600
        focus:outline-none focus:ring-2 focus:ring-red-100
        cursor-pointer
      "
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="M16 17l5-5-5-5" />
        <path d="M21 12H9" />
      </svg>
      Đăng xuất
    </button>
  );
}