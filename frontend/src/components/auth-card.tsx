
import { ReactNode } from 'react';

export default function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-10">
      <div
        className="
          w-full max-w-md
          overflow-hidden rounded-2xl
          border border-slate-200
          bg-white
          shadow-[0_8px_30px_rgba(15,23,42,0.06)]
        "
      >
        {/* Header */}
        <div className="border-b border-slate-100 px-8 pb-6 pt-8">
          <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-[#172b4d] text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {subtitle}
          </p>
        </div>

        {/* Form content */}
        <div className="px-8 py-7">
          {children}
        </div>
      </div>
    </main>
  );
}
