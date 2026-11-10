
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import Toast from '@/components/toast';
import { isValidEmail, passwordRules } from '@/lib/validation';

type Role = 'ADMIN' | 'ACCOUNTANT' | 'OWNER' | 'WORKER';

type Skill = {
  id: number;
  code: string;
  name: string;
};

const ROLES: { value: Role; label: string }[] = [
  { value: 'ADMIN', label: 'Quản trị viên' },
  { value: 'ACCOUNTANT', label: 'Kế toán' },
  { value: 'OWNER', label: 'Chủ doanh nghiệp' },
  { value: 'WORKER', label: 'Người lao động' },
];

export default function RegisterPage() {
  const router = useRouter();

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Account
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState<Role>('ADMIN');

  // Worker
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState<number[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(false);

  // UI
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const isWorker = role === 'WORKER';
  const passwordOk = passwordRules.every((rule) => rule.test(password));

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#315b91] focus:ring-4 focus:ring-blue-50';

  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700';

  // Load skills
  useEffect(() => {
    if (!isWorker) return;

    let cancelled = false;

    async function fetchSkills() {
      setLoadingSkills(true);

      try {
        const res = await fetch('/api/skills');
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(
            Array.isArray(data.message)
              ? data.message.join('\n')
              : data.message || 'Không thể tải danh sách chuyên môn.',
          );
        }

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data.data)
            ? data.data
            : Array.isArray(data.skills)
              ? data.skills
              : [];

        if (!cancelled) setSkills(list);
      } catch (error) {
        if (!cancelled) {
          setToast({
            message:
              error instanceof Error
                ? error.message
                : 'Không thể tải danh sách chuyên môn.',
            type: 'error',
          });
        }
      } finally {
        if (!cancelled) setLoadingSkills(false);
      }
    }

    fetchSkills();

    return () => {
      cancelled = true;
    };
  }, [isWorker]);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  function handleRoleChange(value: Role) {
    setRole(value);

    if (value !== 'WORKER') {
      setFullName('');
      setPhone('');
      setArea('');
      setSelectedSkillIds([]);
    }
  }

  function handleSkillChange(id: number) {
    setSelectedSkillIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id],
    );
  }

  function validateForm() {
    if (!email.trim()) {
      setToast({ message: 'Vui lòng nhập email.', type: 'error' });
      return false;
    }

    if (!isValidEmail(email.trim())) {
      setToast({ message: 'Email không đúng định dạng.', type: 'error' });
      return false;
    }

    if (!password) {
      setToast({ message: 'Vui lòng nhập mật khẩu.', type: 'error' });
      return false;
    }

    if (!passwordOk) {
      setToast({
        message: 'Mật khẩu chưa đáp ứng đầy đủ yêu cầu.',
        type: 'error',
      });
      return false;
    }

    if (!confirm) {
      setToast({
        message: 'Vui lòng nhập lại mật khẩu.',
        type: 'error',
      });
      return false;
    }

    if (password !== confirm) {
      setToast({
        message: 'Mật khẩu nhập lại không khớp.',
        type: 'error',
      });
      return false;
    }

    if (isWorker) {
      if (!fullName.trim()) {
        setToast({ message: 'Vui lòng nhập họ và tên.', type: 'error' });
        return false;
      }

      if (!/^[0-9]{10}$/.test(phone.trim())) {
        setToast({
          message: 'Số điện thoại phải có đúng 10 chữ số.',
          type: 'error',
        });
        return false;
      }

      if (selectedSkillIds.length === 0) {
        setToast({
          message: 'Vui lòng chọn ít nhất một chuyên môn.',
          type: 'error',
        });
        return false;
      }
    }

    return true;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading || !validateForm()) return;

    setLoading(true);

    try {
      const endpoint = isWorker
        ? '/api/workers/register-worker'
        : '/api/auth/register';

      const body = isWorker
        ? {
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          phone: phone.trim(),
          area: area.trim(),
          skillIds: selectedSkillIds,
        }
        : {
          email: email.trim(),
          password,
          role,
        };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setToast({
          message: Array.isArray(data.message)
            ? data.message.join('\n')
            : data.message || 'Đăng ký thất bại. Vui lòng thử lại.',
          type: 'error',
        });
        return;
      }

      setToast({
        message: 'Đăng ký thành công! Vui lòng đăng nhập.',
        type: 'success',
      });

      redirectTimer.current = setTimeout(() => router.push('/login'), 1500);
    } catch {
      setToast({
        message: 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

  function EyeIcon({ visible }: { visible: boolean }) {
    return visible ? (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
        <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" strokeLinecap="round" />
        <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.2 9 7-.3 1.2-1.1 2.5-2.2 3.6M6.2 6.2C4 7.6 2.5 9.7 2 12c.7 2.8 4 7 10 7 1.2 0 2.3-.2 3.3-.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-6 sm:px-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="grid w-full max-w-6xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:min-h-[620px] lg:grid-cols-[0.85fr_1.15fr]">

        {/* LEFT PANEL */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#172b4d] p-10 text-white lg:flex xl:p-12">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path d="M8 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M16 3h5v5M21 3l-9 9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-lg font-semibold tracking-wide">DevSpace</span>
          </div>

          <div className="relative z-10 my-8">
            <div className="mx-auto flex aspect-square w-full max-w-[280px] items-center justify-center">
              <div className="relative flex h-60 w-60 items-center justify-center rounded-full border border-white/10">
                <div className="absolute h-44 w-44 rounded-full border border-dashed border-white/15" />
                <div className="absolute h-32 w-32 rounded-full border border-white/10" />

                <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-12 w-12">
                    <path d="M12 3 4.5 7v5c0 4.5 3.2 7.7 7.5 9 4.3-1.3 7.5-4.5 7.5-9V7L12 3Z" strokeLinejoin="round" />
                    <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>

                <div className="absolute right-2 top-10 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6">
                    <path d="m8 8-4 4 4 4m8-8 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>

                <div className="absolute bottom-8 left-0 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6">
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
                Tạo tài khoản để quản lý thông tin và sử dụng các tính năng của hệ thống một cách thuận tiện.
              </p>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/10 pt-5 text-xs text-slate-400">
            © 2026 DevSpace. All rights reserved.
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex flex-col justify-center px-5 py-7 sm:px-8 lg:px-10 xl:px-14">
          <div className="mx-auto w-full max-w-2xl">

            {/* Mobile brand */}
            <div className="mb-5 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172b4d] text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path d="M8 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M16 3h5v5M21 3l-9 9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-lg font-semibold text-slate-900">DevSpace</span>
            </div>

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

            <form onSubmit={onSubmit} noValidate className="space-y-4">

              {/* ROLE */}
              <div>
                <label htmlFor="role" className={labelClass}>
                  Vai trò tài khoản
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => handleRoleChange(e.target.value as Role)}
                  className={`${inputClass} cursor-pointer`}
                  disabled={loading}
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* WORKER FORM */}
              {isWorker && (
                <div className="space-y-3">

                  {/* Họ tên + Số điện thoại */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="fullName" className={labelClass}>
                        Họ và tên <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nhập họ và tên"
                        className={inputClass}
                        disabled={loading}
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className={labelClass}>
                        Số điện thoại <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={phone}
                        onChange={(e) =>
                          setPhone(e.target.value.replace(/[^0-9]/g, ''))
                        }
                        placeholder="Nhập số điện thoại"
                        className={inputClass}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Địa chỉ email <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Nhập địa chỉ email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                      disabled={loading}
                    />
                  </div>

                  {/* Mật khẩu + Nhập lại mật khẩu */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="password" className={labelClass}>
                        Mật khẩu <span className="text-red-500">*</span>
                      </label>

                      <div className="relative">
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Tạo mật khẩu"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className={`${inputClass} pr-12`}
                          disabled={loading}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                        >
                          <EyeIcon visible={showPassword} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="confirm" className={labelClass}>
                        Nhập lại mật khẩu <span className="text-red-500">*</span>
                      </label>

                      <div className="relative">
                        <input
                          id="confirm"
                          type={showConfirm ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Nhập lại mật khẩu"
                          value={confirm}
                          onChange={(e) => setConfirm(e.target.value)}
                          className={`${inputClass} pr-12`}
                          disabled={loading}
                        />

                        <button
                          type="button"
                          onClick={() => setShowConfirm((prev) => !prev)}
                          aria-label={showConfirm ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                        >
                          <EyeIcon visible={showConfirm} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Yêu cầu mật khẩu */}
                  <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                    <p className="mb-2 text-xs font-medium text-slate-600">
                      Yêu cầu mật khẩu
                    </p>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                      {passwordRules.map((rule) => {
                        const passed = rule.test(password);

                        return (
                          <div
                            key={rule.label}
                            className={`flex items-center gap-1.5 text-xs ${passed ? 'text-emerald-700' : 'text-slate-500'
                              }`}
                          >
                            <span className="shrink-0">
                              {passed ? '✓' : '○'}
                            </span>
                            <span>{rule.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Khu vực + Chuyên môn */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    {/* Khu vực */}
                    <div>
                      <label htmlFor="area" className={labelClass}>
                        Khu vực làm việc
                      </label>
                      <input
                        id="area"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="Ví dụ: Bình Tân"
                        className={inputClass}
                        disabled={loading}
                      />
                    </div>

                    {/* Chuyên môn */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="block text-sm font-medium text-slate-700">
                          Chuyên môn <span className="text-red-500">*</span>
                        </label>

                        <span className="text-xs text-slate-400">
                          Đã chọn {selectedSkillIds.length}
                        </span>
                      </div>

                      <details className="group relative">
                        <summary
                          className={`${inputClass} flex cursor-pointer list-none items-center justify-between gap-2`}
                        >
                          <span className="truncate">
                            {selectedSkillIds.length > 0
                              ? skills
                                .filter((skill) => selectedSkillIds.includes(skill.id))
                                .map((skill) => skill.name)
                                .join(', ') || 'Không tìm thấy chuyên môn'
                              : 'Chọn chuyên môn'}
                          </span>

                          <svg
                            className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              d="m6 9 6 6 6-6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </summary>

                        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                          {loadingSkills ? (
                            <p className="px-2 py-3 text-xs text-slate-400">
                              Đang tải chuyên môn...
                            </p>
                          ) : skills.length === 0 ? (
                            <p className="px-2 py-3 text-xs text-slate-400">
                              Chưa có chuyên môn
                            </p>
                          ) : (
                            <div className="space-y-1">
                              {skills.map((skill) => {
                                const selected = selectedSkillIds.includes(skill.id);

                                return (
                                  <label
                                    key={skill.id}
                                    className={`flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm transition ${selected
                                      ? 'bg-blue-50 text-[#315b91]'
                                      : 'text-slate-700 hover:bg-slate-50'
                                      }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selected}
                                      onChange={() => handleSkillChange(skill.id)}
                                      disabled={loading}
                                      className="h-4 w-4 rounded border-slate-300 accent-[#315b91]"
                                    />

                                    <span>{skill.name}</span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </details>
                    </div>
                  </div>
                </div>
              )}

              {/* ACCOUNT FORM: Các vai trò khác */}
              {!isWorker && (
                <>
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Địa chỉ email
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Nhập địa chỉ email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className={labelClass}>
                      Mật khẩu
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Tạo mật khẩu"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`${inputClass} pr-12`}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      >
                        <EyeIcon visible={showPassword} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirm" className={labelClass}>
                      Nhập lại mật khẩu
                    </label>
                    <div className="relative">
                      <input
                        id="confirm"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Nhập lại mật khẩu"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        className={`${inputClass} pr-12`}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      >
                        <EyeIcon visible={showConfirm} />
                      </button>
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                    <p className="mb-2 text-xs font-medium text-slate-600">
                      Yêu cầu mật khẩu
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                      {passwordRules.map((rule) => {
                        const passed = rule.test(password);

                        return (
                          <div
                            key={rule.label}
                            className={`flex items-center gap-1.5 text-xs ${passed ? 'text-emerald-700' : 'text-slate-500'
                              }`}
                          >
                            <span>{passed ? '✓' : '○'}</span>
                            {rule.label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading || (isWorker && loadingSkills)}
                className="flex w-full cursor-pointer items-center justify-center rounded-lg bg-[#172b4d] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#243f69] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Tạo tài khoản
              </button>
            </form>

            {/* LOGIN */}
            <div className="mt-4 text-center text-sm text-slate-500">
              Đã có tài khoản?{' '}
              <Link
                href="/login"
                className="font-semibold text-[#315b91] hover:underline"
              >
                Đăng nhập
              </Link>
            </div>

            {/* FOOTER */}
            <div className="mt-4 flex items-center justify-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
                <path d="M12 3 4.5 7v5c0 4.5 3.2 7.7 7.5 9 4.3-1.3 7.5-4.5 7.5-9V7L12 3Z" strokeLinejoin="round" />
                <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Thông tin của bạn được bảo vệ an toàn
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
