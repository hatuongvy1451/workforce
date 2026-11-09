
'use client';

import { useState, type FormEvent } from 'react';
import { passwordRules } from '@/lib/validation';
import Toast from '@/components/toast';

type Props = {
    onClose: () => void;
    onSuccess?: () => void;
};

export default function ChangePasswordModal({
    onClose,
    onSuccess,
}: Props) {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [toast, setToast] = useState<{
        message: string;
        type: 'success' | 'error';
    } | null>(null);

    const passwordChecks = passwordRules.map((rule) => ({
        label: rule.label,
        valid: rule.test(newPassword),
    }));

    const isPasswordValid = passwordChecks.every((rule) => rule.valid);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');

        if (!isPasswordValid) {
            setToast({ message: 'Mật khẩu mới chưa đáp ứng đủ các điều kiện.', type: 'error' });
            return;
        }

        if (newPassword !== confirmPassword) {
            setToast({ message: 'Mật khẩu xác nhận không khớp.', type: 'error' });
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/users/change-password', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    Array.isArray(data.message)
                        ? data.message.join(', ')
                        : data.message || 'Đổi mật khẩu thất bại.'
                );
            }

            setToast({
                message: 'Đổi mật khẩu thành công.',
                type: 'success',
            });

            onSuccess?.();
            onClose();
        } catch (err) {
            setToast({
                message: err instanceof Error ? err.message : 'Có lỗi xảy ra.',
                type: 'error',
            });
        } finally {
            setLoading(false);
        }
    }

    const inputClass = `
        w-full rounded-lg border border-slate-300
        bg-white px-3 py-2 pr-11 text-sm text-slate-800
        outline-none transition
        focus:border-blue-500 focus:ring-2 focus:ring-blue-100
    `;

    function renderPasswordToggle(
        visible: boolean,
        toggle: () => void,
    ) {
        return (
            <button
                type="button"
                onClick={toggle}
                className="
                    absolute right-3 top-1/2 -translate-y-1/2
                    text-slate-400 transition
                    hover:text-slate-700 cursor-pointer
                "
                aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
                {visible ? (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 5 9 7a9.8 9.8 0 0 1-2.1 3.1" />
                        <path d="M6.2 6.2C3.7 7.8 2 10.5 2 12c0 2 4 7 10 7 1.1 0 2.1-.2 3-.5" />
                    </svg>
                ) : (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                    </svg>
                )}
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-800">
                        Đổi mật khẩu
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="
                            flex h-8 w-8 items-center justify-center
                            rounded-full text-xl text-slate-500
                            transition duration-200
                            hover:bg-red-50 hover:text-red-600
                            focus:outline-none focus:ring-2 focus:ring-red-100
                            disabled:opacity-50 cursor-pointer
                        "
                        aria-label="Đóng"
                    >
                        ×
                    </button>
                </div>

                {/* Mật khẩu hiện tại */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                        Mật khẩu hiện tại
                    </label>

                    <div className="relative">
                        <input
                            type={showCurrentPassword ? 'text' : 'password'}
                            required
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className={inputClass}
                            placeholder="Nhập mật khẩu hiện tại"
                        />

                        {renderPasswordToggle(
                            showCurrentPassword,
                            () => setShowCurrentPassword(!showCurrentPassword),
                        )}
                    </div>
                </div>

                {/* Mật khẩu mới */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                        Mật khẩu mới
                    </label>

                    <div className="relative">
                        <input
                            type={showNewPassword ? 'text' : 'password'}
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className={inputClass}
                            placeholder="Nhập mật khẩu mới"
                        />

                        {renderPasswordToggle(
                            showNewPassword,
                            () => setShowNewPassword(!showNewPassword),
                        )}
                    </div>

                    {/* Điều kiện mật khẩu */}
                    <div className="mt-3 space-y-1.5">
                        <p className="text-xs font-medium text-slate-600">
                            Mật khẩu phải đáp ứng:
                        </p>

                        {passwordChecks.map((rule) => (
                            <p
                                key={rule.label}
                                className={`flex items-center gap-2 text-xs ${rule.valid ? 'text-green-600' : 'text-slate-400'
                                    }`}
                            >
                                <span>{rule.valid ? '✓' : '○'}</span>
                                {rule.label}
                            </p>
                        ))}
                    </div>
                </div>

                {/* Xác nhận mật khẩu */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                        Xác nhận mật khẩu mới
                    </label>

                    <div className="relative">
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className={inputClass}
                            placeholder="Nhập lại mật khẩu mới"
                        />

                        {renderPasswordToggle(
                            showConfirmPassword,
                            () => setShowConfirmPassword(!showConfirmPassword),
                        )}
                    </div>
                </div>

                {error && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="
                            rounded-lg border border-slate-300
                            bg-white px-4 py-2 text-sm font-medium
                            text-slate-700 transition
                            hover:bg-slate-50
                            disabled:opacity-50 cursor-pointer
                        "
                    >
                        Hủy
                    </button>

                    <button
                        type="submit"
                        disabled={loading || !isPasswordValid}
                        className="
                            rounded-lg bg-blue-600 px-4 py-2
                            text-sm font-medium text-white
                            transition hover:bg-blue-700
                            disabled:cursor-not-allowed disabled:opacity-50 
                            cursor-pointer
                        "
                    >
                        Đổi mật khẩu
                    </button>
                </div>
            </form>
        </div>
    );
}
