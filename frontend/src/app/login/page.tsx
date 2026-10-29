 'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { isValidEmail } from '@/lib/validation';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setEmailError('');

    if (!isValidEmail(email)) {
      setEmailError('Email không đúng định dạng.');
      return;
    }

    if (!password) {
      setError('Vui lòng nhập mật khẩu.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? 'Email hoặc mật khẩu không chính xác.');
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f6fb] p-0 md:p-6 lg:p-10">
      <div className="mx-auto flex min-h-screen max-w-7xl overflow-hidden bg-white shadow-xl shadow-slate-200/60 md:min-h-[680px] md:rounded-3xl lg:min-h-[760px]">
        {/* LEFT: Illustration panel */}
        <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#101a3c] via-[#172554] to-[#312e81] p-10 text-white lg:flex xl:p-14">
          {/* Background decoration */}
          <div className="pointer-events-none absolute -left-32 top-32 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl" />

          <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.25)_1px,transparent_1px)] [background-size:42px_42px]" />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  d="M8 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M16 3h5v5M21 3l-9 9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-wide">DevSpace</span>
          </div>

          {/* Main illustration */}
          <div className="relative z-10 my-10">
            <div className="relative mx-auto flex aspect-square w-full max-w-[390px] items-center justify-center">
              {/* Orbit rings */}
              <div className="absolute h-[88%] w-[88%] rounded-full border border-white/10" />
              <div className="absolute h-[68%] w-[68%] rounded-full border border-dashed border-indigo-200/25" />
              <div className="absolute h-[48%] w-[48%] rounded-full border border-white/10" />

              {/* Main glass card */}
              <div className="relative z-10 w-[82%] -rotate-3 rounded-3xl border border-white/20 bg-white/[0.09] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl transition-transform duration-500 hover:rotate-0">
                <div className="mb-5 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-auto text-xs text-indigo-100/70">
                    welcome.tsx
                  </span>
                </div>

                <div className="space-y-3 font-mono text-sm leading-6">
                  <p className="text-indigo-200">
                    <span className="text-pink-300">const</span> user = {'{'}
                  </p>
                  <p className="pl-5 text-sky-200">
                    name: <span className="text-emerald-300">'Developer'</span>,
                  </p>
                  <p className="pl-5 text-sky-200">
                    status: <span className="text-emerald-300">'online'</span>,
                  </p>
                  <p className="pl-5 text-sky-200">
                    access: <span className="text-emerald-300">true</span>
                  </p>
                  <p className="text-indigo-200">{'}'};</p>
                  <div className="mt-5 rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-3 py-2.5">
                    <div className="flex items-center gap-2 text-xs text-emerald-200">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                      System ready. Let&apos;s build!
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating icon cards */}
              <div className="absolute right-0 top-[16%] flex h-14 w-14 rotate-12 items-center justify-center rounded-2xl border border-white/20 bg-sky-400/20 shadow-xl backdrop-blur-lg">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-7 w-7 text-sky-200"
                >
                  <path
                    d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="absolute bottom-[15%] left-0 flex h-14 w-14 -rotate-12 items-center justify-center rounded-2xl border border-white/20 bg-violet-400/20 shadow-xl backdrop-blur-lg">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-7 w-7 text-violet-200"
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

              <div className="absolute left-[14%] top-[10%] h-3 w-3 rounded-full bg-sky-300 shadow-lg shadow-sky-300/60" />
              <div className="absolute bottom-[12%] right-[15%] h-2.5 w-2.5 rounded-full bg-violet-300 shadow-lg shadow-violet-300/60" />
            </div>

            <div className="mx-auto mt-3 max-w-md text-center">
              <h1 className="text-3xl font-bold leading-tight xl:text-4xl">
                Your ideas.
                <br />
                Your code. Your future.
              </h1>
              <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-indigo-100/75">
                Không gian làm việc của bạn, nơi mọi ý tưởng có thể trở thành
                hiện thực.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-indigo-100/60">
            <span>© {new Date().getFullYear()} DevSpace</span>
            <span>Build something amazing.</span>
          </div>
        </section>

        {/* RIGHT: Login form */}
        <section className="flex w-full flex-col justify-center px-6 py-10 sm:px-12 md:px-16 lg:w-1/2 lg:px-12 xl:px-20">
          {/* Mobile brand */}
          <div className="mb-12 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
              >
                <path
                  d="M8 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M16 3h5v5M21 3l-9 9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-wide text-slate-900">
              DevSpace
            </span>
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="mb-9">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
                Welcome back
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Đăng nhập
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Chào mừng bạn quay trở lại! Vui lòng nhập thông tin tài khoản
                của bạn.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5" noValidate>
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Địa chỉ email
                </label>
                <div
                  className={`flex items-center rounded-xl border bg-white transition-all duration-200 focus-within:ring-4 ${
                    emailError
                      ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-100'
                      : 'border-slate-200 focus-within:border-indigo-500 focus-within:ring-indigo-100'
                  }`}
                >
                  <span className="pl-4 text-slate-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      className="h-5 w-5"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <path
                        d="m4 7 8 6 8-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'email-error' : undefined}
                    className="w-full rounded-xl bg-transparent px-3 py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
                {emailError && (
                  <p
                    id="email-error"
                    role="alert"
                    className="mt-2 text-xs text-red-600"
                  >
                    {emailError}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Mật khẩu
                  </label>
                  <Link
                    href="/forgot-password"
                    className="cursor-pointer text-xs font-semibold text-indigo-600 transition-colors hover:text-indigo-800 hover:underline"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>

                <div className="flex items-center rounded-xl border border-slate-200 bg-white transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100">
                  <span className="pl-4 text-slate-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      className="h-5 w-5"
                    >
                      <rect x="4" y="10" width="16" height="11" rx="3" />
                      <path
                        d="M8 10V7a4 4 0 1 1 8 0v3"
                        strokeLinecap="round"
                      />
                      <path d="M12 14v3" strokeLinecap="round" />
                    </svg>
                  </span>

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Nhập mật khẩu của bạn"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent px-3 py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-pressed={showPassword}
                    className="mr-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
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

              {/* Error message */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="mt-0.5 h-4 w-4 shrink-0"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path
                      d="M12 8v5m0 3h.01"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200/70 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-200/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <svg
                      className="h-5 w-5 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="opacity-25"
                      />
                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                    Đang đăng nhập...
                  </>
                ) : (
                  <>
                    Đăng nhập
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    >
                      <path
                        d="M5 12h14m-6-6 6 6-6 6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Register */}
            <div className="mt-8 text-center text-sm text-slate-500">
              Chưa có tài khoản?{' '}
              <Link
                href="/register"
                className="cursor-pointer font-semibold text-indigo-600 transition-colors hover:text-indigo-800 hover:underline"
              >
                Đăng ký ngay
              </Link>
            </div>

            <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-400">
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
              Thông tin của bạn luôn được bảo vệ
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}