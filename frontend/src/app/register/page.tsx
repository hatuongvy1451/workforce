'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { isValidEmail, passwordRules } from '@/lib/validation';

const ROLES = [
  { value: 'OWNER', label: 'Chủ doanh nghiệp' },
  { value: 'WORKER', label: 'Người lao động' },
];

export default function RegisterPage() {
  const router = useRouter();

  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState('OWNER');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordOk = passwordRules.every((rule) =>
    rule.test(password),
  );

  function showToast(
    message: string,
    type: 'success' | 'error' = 'error',
  ) {
    setToast(message);
    setToastType(type);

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

    if (!isValidEmail(email.trim())) {
      showToast('Email không đúng định dạng.');
      return;
    }

    if (!password) {
      showToast('Vui lòng nhập mật khẩu.');
      return;
    }

    if (!passwordOk) {
      showToast('Mật khẩu chưa đáp ứng đầy đủ yêu cầu.');
      return;
    }

    if (!confirm) {
      showToast('Vui lòng nhập lại mật khẩu.');
      return;
    }

    if (password !== confirm) {
      showToast('Mật khẩu nhập lại không khớp.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
          role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;

        showToast(message || 'Đăng ký thất bại. Vui lòng thử lại.');
        setLoading(false);
        return;
      }

      showToast('Đăng ký thành công! Vui lòng đăng nhập.', 'success');

      // Chờ hiển thị thông báo thành công rồi chuyển trang
      setTimeout(() => {
        router.push('/login');
      }, 1500);

    } catch {
      showToast('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
      setLoading(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#315b91] focus:ring-4 focus:ring-blue-50';

  const labelClass =
    'mb-1.5 block text-sm font-medium text-slate-700';

  function EyeIcon({ visible }: { visible: boolean }) {
    return visible ? (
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
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-6 sm:px-6">


      {/* TOAST */}
      {toast && (
        <div className="fixed right-5 top-5 z-[100] animate-in slide-in-from-top-2 duration-300">
          <div
            role="alert"
            className={`flex min-w-[280px] max-w-sm items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg ${toastType === 'success'
              ? 'border-emerald-200'
              : 'border-red-200'
              }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${toastType === 'success'
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-red-50 text-red-600'
                }`}
            >
              {toastType === 'success' ? '✓' : '✕'}
            </div>

            <p className="text-sm font-medium text-slate-700">
              {toast}
            </p>

            <button
              type="button"
              onClick={() => {
                setToast('');
                if (toastTimer.current) {
                  clearTimeout(toastTimer.current);
                  toastTimer.current = null;
                }
              }}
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

          {/* Illustration */}
          <div className="relative z-10 my-8">
            <div className="mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center">
              <div className="relative flex h-60 w-60 items-center justify-center rounded-full border border-white/10">
                <div className="absolute h-44 w-44 rounded-full border border-dashed border-white/15" />
                <div className="absolute h-32 w-32 rounded-full border border-white/10" />

                <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-12 w-12"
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
                </div>

                <div className="absolute right-2 top-10 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-6 w-6"
                  >
                    <path
                      d="m8 8-4 4 4 4m8-8 4 4-4 4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="absolute bottom-8 left-0 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-6 w-6"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="3" />
                    <path d="M8 9h8M8 13h5" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="mx-auto max-w-md text-center">
              <h1 className="text-3xl font-semibold leading-tight">
                Bắt đầu hành trình
                <br />
                cùng DevSpace.
              </h1>
              <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-slate-300">
                Tạo tài khoản để quản lý thông tin và sử dụng
                các tính năng của hệ thống một cách thuận tiện.
              </p>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/10 pt-5 text-xs text-slate-400">
            © 2026 DevSpace. All rights reserved.
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex flex-col justify-center px-5 py-7 sm:px-10 lg:px-10 xl:px-14">

          {/* Mobile brand */}
          <div className="mb-6 flex items-center gap-3 lg:hidden">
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
            <div className="mb-5">
              <p className="mb-2 text-xs font-medium tracking-wide text-[#315b91]">
                TẠO TÀI KHOẢN MỚI
              </p>

              <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Đăng ký
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Vui lòng điền thông tin bên dưới để tạo tài khoản.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-3.5" noValidate>

              {/* EMAIL */}
              <div>
                <label htmlFor="email" className={labelClass}>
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
                  className={inputClass}
                />
              </div>

              {/* ROLE */}
              <div>
                <label htmlFor="role" className={labelClass}>
                  Vai trò tài khoản
                </label>
                <select
                  id="role"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* PASSWORD */}
              <div>
                <label htmlFor="password" className={labelClass}>
                  Mật khẩu
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Tạo mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>

                {/* PASSWORD RULES */}
                <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-2 text-xs font-medium text-slate-600">
                    Yêu cầu mật khẩu
                  </p>

                  <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {passwordRules.map((rule) => {
                      const passed = rule.test(password);

                      return (
                        <li
                          key={rule.label}
                          className={`flex items-start gap-1.5 text-xs leading-4 ${passed ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                        >
                          <span
                            className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[9px] ${passed
                              ? 'bg-emerald-100'
                              : 'bg-slate-200'
                              }`}
                          >
                            {passed ? '✓' : '○'}
                          </span>
                          {rule.label}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label htmlFor="confirm" className={labelClass}>
                  Nhập lại mật khẩu
                </label>

                <div className="relative">
                  <input
                    id="confirm"
                    name="confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm
                        ? 'Ẩn mật khẩu xác nhận'
                        : 'Hiện mật khẩu xác nhận'
                    }
                    aria-pressed={showConfirm}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    <EyeIcon visible={showConfirm} />
                  </button>
                </div>

                {confirm && confirm === password && (
                  <p className="mt-1.5 text-xs text-emerald-700">
                    ✓ Mật khẩu khớp.
                  </p>
                )}
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center rounded-lg bg-[#172b4d] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#243f69] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
              </button>
            </form>

            {/* LOGIN */}
            <div className="mt-5 text-center text-sm text-slate-500">
              Đã có tài khoản?{' '}
              <Link
                href="/login"
                className="font-semibold text-[#315b91] hover:underline"
              >
                Đăng nhập
              </Link>
            </div>

            {/* FOOTER */}
            <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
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
