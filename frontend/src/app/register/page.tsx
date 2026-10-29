'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { isValidEmail, passwordRules } from '@/lib/validation';

const ROLES = [
  { value: 'OWNER', label: 'Chủ doanh nghiệp' },
  { value: 'WORKER', label: 'Người lao động' },
];

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState('OWNER');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const passwordOk = passwordRules.every((rule) =>
    rule.test(password),
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError('');
    setEmailError('');
    setConfirmError('');

    if (!isValidEmail(email)) {
      setEmailError('Email không đúng định dạng.');
      return;
    }

    if (!passwordOk) {
      setError('Vui lòng đáp ứng đầy đủ các yêu cầu mật khẩu.');
      return;
    }

    if (password !== confirm) {
      setConfirmError('Mật khẩu nhập lại không khớp.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? 'Đăng ký thất bại. Vui lòng thử lại.');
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

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100';

  const labelClass =
    'mb-2 block text-sm font-semibold text-slate-700';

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
    <main className="min-h-screen bg-[#f4f6fb] md:p-6 lg:p-10">
      <div className="mx-auto flex min-h-screen max-w-7xl overflow-hidden bg-white shadow-xl shadow-slate-200/60 md:min-h-[680px] md:rounded-3xl lg:min-h-[760px]">

        {/* LEFT PANEL */}
        <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#101a3c] via-[#172554] to-[#312e81] p-10 text-white lg:flex xl:p-14">
          <div className="pointer-events-none absolute -left-32 top-32 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl" />

          <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.25)_1px,transparent_1px)] [background-size:42px_42px]" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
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
            <span className="text-xl font-bold tracking-wide">
              DevSpace
            </span>
          </div>

          <div className="relative z-10 my-10">
            <div className="relative mx-auto flex aspect-square w-full max-w-[390px] items-center justify-center">
              <div className="absolute h-[88%] w-[88%] rounded-full border border-white/10" />
              <div className="absolute h-[68%] w-[68%] rounded-full border border-dashed border-indigo-200/25" />
              <div className="absolute h-[48%] w-[48%] rounded-full border border-white/10" />

              <div className="relative z-10 w-[82%] -rotate-3 rounded-3xl border border-white/20 bg-white/[0.09] p-6 shadow-2xl backdrop-blur-xl transition-transform duration-500 hover:rotate-0">
                <div className="mb-6 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-auto text-xs text-indigo-100/70">
                    create-account.ts
                  </span>
                </div>

                <div className="space-y-4 font-mono text-sm">
                  <p className="text-pink-300">
                    const <span className="text-sky-200">account</span> = {'{'}
                  </p>
                  <p className="pl-5 text-sky-200">
                    email: <span className="text-emerald-300">'you@email.com'</span>,
                  </p>
                  <p className="pl-5 text-sky-200">
                    secure: <span className="text-emerald-300">true</span>,
                  </p>
                  <p className="pl-5 text-sky-200">
                    role: <span className="text-emerald-300">'developer'</span>
                  </p>
                  <p className="text-pink-300">{'}'};</p>

                  <div className="mt-5 rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-3 py-3">
                    <div className="flex items-center gap-2 text-xs text-emerald-200">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                      >
                        <path
                          d="m5 12 4 4L19 6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Your journey starts here.
                    </div>
                  </div>
                </div>
              </div>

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
            </div>

            <div className="mx-auto mt-3 max-w-md text-center">
              <h1 className="text-3xl font-bold leading-tight xl:text-4xl">
                Start your journey.
                <br />
                Create your future.
              </h1>
              <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-indigo-100/75">
                Tạo tài khoản để bắt đầu hành trình và khám phá không gian
                làm việc của bạn.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-indigo-100/60">
            <span>© {new Date().getFullYear()} DevSpace</span>
            <span>Built for your next big idea.</span>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex w-full flex-col justify-center px-6 py-10 sm:px-12 md:px-16 lg:w-1/2 lg:px-12 xl:px-20">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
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
            <span className="text-xl font-bold text-slate-900">
              DevSpace
            </span>
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="mb-7">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
                Get started
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Tạo tài khoản
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Điền thông tin bên dưới để tạo tài khoản mới.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5" noValidate>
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
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'email-error' : undefined}
                  className={`${inputClass} ${
                    emailError
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                      : ''
                  }`}
                />
                {emailError && (
                  <p id="email-error" role="alert" className="mt-2 text-xs text-red-600">
                    {emailError}
                  </p>
                )}
              </div>

              {/* ROLE */}
              <div>
                <label htmlFor="role" className={labelClass}>
                  Bạn đăng ký với vai trò
                </label>
                <div className="relative">
                  <select
                    id="role"
                    name="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className={`${inputClass} cursor-pointer appearance-none pr-10`}
                  >
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  >
                    <path
                      d="m7 10 5 5 5-5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  Chọn vai trò phù hợp với tài khoản của bạn.
                </p>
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
                    placeholder="Tạo mật khẩu của bạn"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>

                {/* PASSWORD RULES */}
                <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <p className="mb-2.5 text-xs font-semibold text-slate-600">
                    Mật khẩu cần đáp ứng:
                  </p>
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {passwordRules.map((rule) => {
                      const passed = rule.test(password);

                      return (
                        <li
                          key={rule.label}
                          className={`flex items-start gap-2 text-xs leading-5 transition-colors ${
                            passed ? 'text-emerald-600' : 'text-slate-400'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                              passed
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {passed ? '✓' : '○'}
                          </span>
                          <span>{rule.label}</span>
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
                    placeholder="Nhập lại mật khẩu của bạn"
                    value={confirm}
                    onChange={(e) => {
                      setConfirm(e.target.value);
                      if (confirmError) setConfirmError('');
                    }}
                    aria-invalid={Boolean(confirmError)}
                    aria-describedby={confirmError ? 'confirm-error' : undefined}
                    className={`${inputClass} pr-12 ${
                      confirmError
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                        : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                    aria-pressed={showConfirm}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <EyeIcon visible={showConfirm} />
                  </button>
                </div>

                {confirmError && (
                  <p id="confirm-error" role="alert" className="mt-2 text-xs text-red-600">
                    {confirmError}
                  </p>
                )}

                {confirm && !confirmError && (
                  <p className={`mt-2 text-xs ${
                    confirm === password ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {confirm === password
                      ? '✓ Mật khẩu khớp.'
                      : 'Mật khẩu nhập lại chưa khớp.'}
                  </p>
                )}
              </div>

              {/* ERROR */}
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
                    <path d="M12 8v5m0 3h.01" strokeLinecap="round" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200/70 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5 animate-spin"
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
                    Đang tạo tài khoản...
                  </>
                ) : (
                  <>
                    Tạo tài khoản
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4"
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

            {/* LOGIN LINK */}
            <div className="mt-7 text-center text-sm text-slate-500">
              Đã có tài khoản?{' '}
              <Link
                href="/login"
                className="cursor-pointer font-semibold text-indigo-600 transition-colors hover:text-indigo-800 hover:underline"
              >
                Đăng nhập
              </Link>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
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