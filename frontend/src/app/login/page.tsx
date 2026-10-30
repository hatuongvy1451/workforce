
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { isValidEmail } from '@/lib/validation';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showToast(message: string) {
    setToast(message);

    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }

    toastTimer.current = setTimeout(() => {
      setToast('');
      toastTimer.current = null;
    }, 3000);
  }

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    };
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim()) {
      showToast('Vui lòng nhập email.');
      return;
    }

    if (!isValidEmail(email)) {
      showToast('Email không đúng định dạng.');
      return;
    }

    if (!password.trim()) {
      showToast('Vui lòng nhập mật khẩu.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message ?? 'Email hoặc mật khẩu không chính xác.');
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      showToast('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-8 sm:px-6">
      {toast && (
        <div className="fixed right-5 top-5 z-[100] animate-in slide-in-from-top-2 duration-300">
          <div
            role="alert"
            className="flex min-w-[280px] max-w-sm items-center gap-3 rounded-xl border border-red-200 bg-white px-4 py-3 shadow-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />
                <path
                  d="M12 8v4m0 4h.01"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p className="text-sm font-medium text-slate-700">
              {toast}
            </p>

            <button
              type="button"
              onClick={() => setToast('')}
              className="ml-auto text-slate-400 transition hover:text-slate-700"
              aria-label="Đóng thông báo"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:min-h-[620px] lg:grid-cols-2">

        {/* LEFT PANEL */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#172b4d] p-12 text-white lg:flex">

          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full border border-white/10" />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path
                  d="M8 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M16 3h5v5M21 3l-9 9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-lg font-semibold tracking-wide">
              DevSpace
            </span>
          </div>

          {/* Content */}
          <div className="relative z-10 max-w-md">
            <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-9 w-9 text-white"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path
                  d="m7 9 3 3-3 3m6 0h4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h1 className="text-3xl font-semibold leading-tight tracking-tight">
              Quản lý công việc
              <br />
              một cách hiệu quả.
            </h1>

            <p className="mt-5 text-sm leading-7 text-slate-300">
              DevSpace cung cấp không gian làm việc tập trung,
              giúp bạn quản lý thông tin và theo dõi hoạt động
              một cách dễ dàng, thuận tiện.
            </p>

            <div className="mt-8 flex items-center gap-3 text-sm text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Hệ thống quản lý trực tuyến
            </div>
          </div>

          <div className="relative z-10 border-t border-white/10 pt-5 text-xs text-slate-400">
            © 2026 DevSpace. All rights reserved.
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-14">

          {/* Mobile brand */}
          <div className="mb-12 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172b4d] text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path
                  d="M8 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M16 3h5v5M21 3l-9 9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-lg font-semibold text-slate-900">
              DevSpace
            </span>
          </div>

          <div className="mx-auto w-full max-w-md">

            {/* Heading */}
            <div className="mb-9">
              <p className="mb-3 text-sm font-medium text-[#315b91]">
                CHÀO MỪNG BẠN QUAY TRỞ LẠI
              </p>

              <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                Đăng nhập
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Vui lòng nhập thông tin tài khoản để tiếp tục.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5" noValidate>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Địa chỉ email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Nhập địa chỉ email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#315b91] focus:ring-4 focus:ring-blue-50"
                />
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-slate-700"
                  >
                    Mật khẩu
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#315b91] hover:underline"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Nhập mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#315b91] focus:ring-4 focus:ring-blue-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        className="h-5 w-5"
                      >
                        <path
                          d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.2 9 7-.3 1.2-1.1 2.5-2.2 3.6M6.2 6.2C4 7.6 2.5 9.7 2 12c.7 2.8 4 7 10 7 1.2 0 2.3-.2 3.3-.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        className="h-5 w-5"
                      >
                        <path
                          d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"
                          strokeLinejoin="round"
                        />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center rounded-lg bg-[#172b4d] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#243f69] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </form>

            {/* Register */}
            <div className="mt-8 text-center text-sm text-slate-500">
              Chưa có tài khoản?{' '}
              <Link
                href="/register"
                className="font-semibold text-[#315b91] hover:underline"
              >
                Đăng ký ngay
              </Link>
            </div>

            {/* Footer */}
            <div className="mt-10 flex items-center justify-center gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-4 w-4"
              >
                <path
                  d="M12 3 4.5 7v5c0 4.5 3.2 7.7 7.5 9 4.3-1.3 7.5-4.5 7.5-9V7L12 3Z"
                  strokeLinejoin="round"
                />
                <path
                  d="m9 12 2 2 4-4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Thông tin của bạn được bảo vệ an toàn
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}
