'use client';

import { useEffect } from 'react';

type ToastProps = {
    message: string;
    type: 'success' | 'error';
    onClose: () => void;
};

export default function Toast({ message, type, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed right-5 top-5 z-[100] animate-in slide-in-from-top-2">
            <div className={`flex min-w-[300px] items-center gap-3 rounded-xl border bg-white p-4 shadow-lg ${
                type === 'success'
                    ? 'border-green-200'
                    : 'border-red-200'
            }`}>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-lg ${
                    type === 'success'
                        ? 'bg-green-100 text-green-600'
                        : 'bg-red-100 text-red-600'
                }`}>
                    {type === 'success' ? '✓' : '✕'}
                </span>

                <p className="flex-1 text-sm font-medium text-slate-700">
                    {message}
                </p>

                <button
                    onClick={onClose}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                    ✕
                </button>
            </div>
        </div>
    );
}