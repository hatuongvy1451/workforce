'use client';

import { useEffect, useState } from 'react';
import Toast from '@/components/toast';

type WorkerTaskStatus =
    | 'Chờ xử lý'
    | 'Đang thực hiện'
    | 'Đã hoàn thành'
    | 'Đã từ chối';

type WorkerTask = {
    id: string;
    code: string;
    title: string;
    description?: string;
    type: string;
    workerId?: string;
    workerName?: string;
    workerPhone?: string;
    skills?: string[];
    location: string;
    priority?: string;
    startDate?: string | null;
    dueDate: string;
    status: WorkerTaskStatus;
    feedbacks?: {
        id: string;
        reason: string;
        content?: string | null;
        status: string;
        createdAt?: string;
    }[];
};

type WorkerDashboardWorkspaceProps = {
    email: string;
    userId: string;
    logoutButton: React.ReactNode;
};

type Worker = {
    id: string;
    code: string;
    fullName: string;
    phone?: string;
    area?: string;
    status?: string;
    user?: {
        id: string;
        email: string;
        role: string;
        active?: boolean;
    };
    skills?: {
        id: string;
        name: string;
    }[];
};

type ApiTask = {
    id: string;
    code: string;
    title: string;
    description?: string | null;
    location?: string | null;
    startDate?: string | null;
    dueDate?: string | null;
    priority?: string | null;
    status: string;
    serviceType?: {
        name: string;
    } | null;
    worker?: {
        id: string;
        fullName: string;
        phone?: string | null;
        skills?: {
            id: string;
            name: string;
        }[];
    } | null;
    feedbacks?: {
        id: string;
        reason: string;
        content?: string | null;
        status: string;
        createdAt?: string;
    }[];
};

function mapTaskStatus(status: string): WorkerTaskStatus {
    switch (status) {
        case 'OPEN':
            return 'Chờ xử lý';
        case 'ACCEPTED':
            return 'Đang thực hiện';
        case 'CLOSED':
            return 'Đã hoàn thành';
        case 'REJECTED':
            return 'Đã từ chối';
        default:
            return 'Chờ xử lý';
    }
}

export default function WorkerDashboardWorkspace({
    email,
    userId,
    logoutButton,
}: WorkerDashboardWorkspaceProps) {
    const [activeTab, setActiveTab] = useState('Tổng quan');
    const [selectedTask, setSelectedTask] = useState<WorkerTask | null>(null);
    const [modalMode, setModalMode] = useState<'detail' | 'reject'>('detail');
    const [rejectReason, setRejectReason] = useState('');
    const [toast, setToast] = useState<{
        message: string;
        type: 'success' | 'error';
    } | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;

    const [worker, setWorker] = useState<Worker | null>(null);

    const [profile, setProfile] = useState({
        code: '',
        fullName: '',
        phone: '',
        area: '',
        status: '',
    });

    const [profileErrors, setProfileErrors] = useState({
        fullName: '',
        phone: '',
    });

    const [isEditingProfile, setIsEditingProfile] = useState(false);

    const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [showPasswords, setShowPasswords] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
    });

    const [tasks, setTasks] = useState<WorkerTask[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);

    function validateProfile() {
        if (!profile.fullName.trim()) {
            setToast({
                message: 'Họ tên không được để trống',
                type: 'error',
            });
            return false;
        }

        if (!profile.phone.trim()) {
            setToast({
                message: 'Số điện thoại không được để trống',
                type: 'error',
            });
            return false;
        }

        if (!/^[0-9]{10}$/.test(profile.phone)) {
            setToast({
                message: 'Số điện thoại phải có đúng 10 chữ số',
                type: 'error',
            });
            return false;
        }

        return true;
    }

    useEffect(() => {
        async function fetchMyTasks() {
            try {
                setLoading(true);
                setError('');

                const res = await fetch('/api/tasks/my-tasks', {
                    method: 'GET',
                    cache: 'no-store',
                });

                if (!res.ok) {
                    throw new Error('Không thể tải danh sách công việc');
                }

                const data: ApiTask[] = await res.json();

                console.log('Công việc của tôi:', data);

                const mappedTasks: WorkerTask[] = data.map((task) => ({
                    id: task.id,
                    code: task.code,
                    title: task.title,
                    description: task.description ?? '',
                    type: task.serviceType?.name ?? '',
                    workerId: worker?.id,
                    workerName: worker?.fullName ?? '',
                    workerPhone: worker?.phone ?? '',
                    skills: worker?.skills?.map((skill) => skill.name) ?? [],
                    location: task.location ?? '',
                    priority: task.priority ?? '',
                    startDate: task.startDate ?? null,
                    dueDate: task.dueDate ?? '',
                    status: mapTaskStatus(task.status),
                    feedbacks: task.feedbacks ?? [],
                }));

                setTasks(mappedTasks);
            } catch (error) {
                console.error('Lỗi lấy công việc:', error);
                setError('Không thể tải danh sách công việc.');
            } finally {
                setLoading(false);
            }
        }

        fetchMyTasks();
    }, []);

    useEffect(() => {
        async function fetchWorker() {
            try {

                const res = await fetch(
                    `/api/workers/by-user/${encodeURIComponent(userId)}`,
                    {
                        method: 'GET',
                        cache: 'no-store',
                    },
                );

                const data = await res.json();

                console.log('API worker status:', res.status);
                console.log('API worker response:', data);

                if (!res.ok) {
                    throw new Error(
                        data.message || 'Không thể tải thông tin người lao động',
                    );
                }

                setWorker(data);

                setProfile({
                    code: data.code ?? '',
                    fullName: data.fullName ?? '',
                    phone: data.phone ?? '',
                    area: data.area ?? '',
                    status: data.status ?? '',
                });
            } catch (error) {
                console.error('Lỗi lấy thông tin worker:', error);
            }
        }

        if (userId) {
            fetchWorker();
        } else {
            console.error('Không có userId để lấy thông tin worker');
        }
    }, [userId]);

    function handleProfileChange(
        e: React.ChangeEvent<HTMLInputElement>,
    ) {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    function cancelProfileEdit() {
        setProfile({
            code: worker?.code ?? '',
            fullName: worker?.fullName ?? '',
            phone: worker?.phone ?? '',
            area: worker?.area ?? '',
            status: worker?.status ?? '',
        });
        setIsEditingProfile(false);
    }

    async function saveProfile() {
        if (!worker) {
            setToast({
                message: 'Không có thông tin người lao động để cập nhật',
                type: 'error',
            });
            return;
        }

        if (!validateProfile()) {
            return;
        }

        try {
            const res = await fetch(
                `/api/workers/${encodeURIComponent(worker.id)}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        fullName: profile.fullName,
                        phone: profile.phone,
                        area: profile.area,
                    }),
                },
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(
                    data.message || 'Không thể cập nhật thông tin',
                );
            }

            setWorker(data);

            setProfile({
                code: data.code ?? '',
                fullName: data.fullName ?? '',
                phone: data.phone ?? '',
                area: data.area ?? '',
                status: data.status ?? '',
            });

            setIsEditingProfile(false);
            setToast({
                message: 'Cập nhật thông tin thành công!',
                type: 'success',
            });
        } catch (error) {
            console.error('Lỗi cập nhật worker:', error);
            setToast({
                message: error instanceof Error
                    ? error.message
                    : 'Đã xảy ra lỗi khi cập nhật',
                type: 'error',
            });
        }
    }

    async function changePassword() {
        const { currentPassword, newPassword, confirmPassword } = passwordForm;

        if (!currentPassword || !newPassword || !confirmPassword) {
            setToast({
                message: 'Vui lòng nhập đầy đủ thông tin',
                type: 'error',
            });
            return;
        }

        if (newPassword.length < 8) {
            setToast({
                message: 'Mật khẩu mới phải có ít nhất 8 ký tự',
                type: 'error',
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            setToast({
                message: 'Mật khẩu xác nhận không khớp',
                type: 'error',
            });
            return;
        }

        if (currentPassword === newPassword) {
            setToast({
                message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
                type: 'error',
            });
            return;
        }

        try {
            setIsSubmittingPassword(true);

            const res = await fetch('/api/users/change-password', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(
                    Array.isArray(data.message)
                        ? data.message.join(', ')
                        : data.message || 'Không thể đổi mật khẩu',
                );
            }

            setPasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });

            setShowPasswords({
                currentPassword: false,
                newPassword: false,
                confirmPassword: false,
            });

            setIsChangingPassword(false);

            setToast({
                message: data.message || 'Đổi mật khẩu thành công!',
                type: 'success',
            });
        } catch (error) {
            setToast({
                message: error instanceof Error
                    ? error.message
                    : 'Đã xảy ra lỗi khi đổi mật khẩu',
                type: 'error',
            });
        } finally {
            setIsSubmittingPassword(false);
        }
    }

    const pending = tasks.filter((t) => t.status === 'Chờ xử lý').length;
    const doing = tasks.filter((t) => t.status === 'Đang thực hiện').length;
    const completed = tasks.filter((t) => t.status === 'Đã hoàn thành').length;

    async function updateTaskStatus(
        id: string,
        status: 'UNASSIGNED' | 'OPEN' | 'ACCEPTED' | 'REJECTED' | 'CLOSED',
        reason?: string,
    ) {
        try {
            setUpdatingTaskId(id);

            const res = await fetch(`/api/tasks/${encodeURIComponent(id)}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status, ...(reason ? { reason } : {}), }),
            });

            const data = await res.json().catch(() => null);

            if (!res.ok) {
                throw new Error(
                    data?.message || 'Không thể cập nhật trạng thái công việc',
                );
            }

            setTasks((prev) =>
                prev.map((task) =>
                    task.id === id
                        ? {
                            ...task,
                            status: mapTaskStatus(status),
                            feedbacks:
                                status === 'REJECTED' && reason
                                    ? [
                                        ...(task.feedbacks ?? []),
                                        {
                                            id: `local-${id}`,
                                            reason,
                                            content: null,
                                            status: 'OPEN',
                                            createdAt: new Date().toISOString(),
                                        },
                                    ]
                                    : task.feedbacks,
                        }
                        : task,
                ),
            );

            setToast({
                message:
                    status === 'ACCEPTED'
                        ? 'Nhận công việc thành công!'
                        : status === 'REJECTED'
                            ? 'Đã từ chối công việc!'
                            : 'Đã báo hoàn thành công việc!',
                type: 'success',
            });

            return true;
        } catch (error) {
            console.error('Lỗi cập nhật trạng thái:', error);

            setToast({
                message: error instanceof Error
                    ? error.message
                    : 'Đã xảy ra lỗi',
                type: 'error',
            });

            return false;
        } finally {
            setUpdatingTaskId(null);
        }
    }

    async function acceptTask(id: string): Promise<boolean> {
        return await updateTaskStatus(id, 'ACCEPTED');
    }

    async function rejectTask() {
        if (!selectedTask) {
            setToast({
                message: 'Không tìm thấy công việc cần từ chối',
                type: 'error',
            });
            return;
        }

        if (!rejectReason.trim()) {
            setToast({
                message: 'Vui lòng nhập lý do từ chối',
                type: 'error',
            });
            return;
        }

        const success = await updateTaskStatus(
            selectedTask.id,
            'REJECTED',
            rejectReason.trim(),
        );

        if (success) {
            setRejectReason('');
            setSelectedTask(null);
        }
    }

    async function completeTask(id: string) {
        await updateTaskStatus(id, 'CLOSED');
    }

    const filteredTasks =
        activeTab === 'Tổng quan' || activeTab === 'Công việc của tôi'
            ? tasks
            : tasks.filter((task) => task.status === activeTab);

    const totalPages = Math.ceil(filteredTasks.length / pageSize);

    const visibleTasks =
        activeTab === 'Công việc của tôi'
            ? filteredTasks.slice(
                (currentPage - 1) * pageSize,
                currentPage * pageSize,
            )
            : filteredTasks;

    function statusClass(status: WorkerTaskStatus) {
        switch (status) {
            case 'Chờ xử lý':
                return 'bg-amber-100 text-amber-700';
            case 'Đang thực hiện':
                return 'bg-blue-100 text-blue-700';
            case 'Đã hoàn thành':
                return 'bg-emerald-100 text-emerald-700';
            case 'Đã từ chối':
                return 'bg-red-100 text-red-700';
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            {/* Sidebar */}
            <aside className="flex w-full flex-col border-r border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:w-64">
                <div className="border-b border-slate-100 px-6 py-5">
                    <h1 className="text-xl font-bold text-[#172b47]">
                        Work Management
                    </h1>
                    <p className="mt-1 text-xs text-slate-500">
                        Cổng thông tin người lao động
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto p-4">
                    {[
                        'Tổng quan',
                        'Công việc của tôi',
                        'Chờ xử lý',
                        'Đang thực hiện',
                        'Đã hoàn thành',
                        'Đã từ chối',
                    ].map((item) => (
                        <button
                            key={item}
                            onClick={() => {
                                setActiveTab(item);
                                setCurrentPage(1);
                            }}
                            className={`w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition cursor-pointer ${activeTab === item
                                ? 'bg-[#172b47] text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                                }`}
                        >
                            {item}
                        </button>
                    ))}
                </nav>

                {/* Account Card */}
                <div className="mt-auto border-t border-slate-200 p-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#172b47] text-sm font-bold text-white">
                                {email.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800">
                                    {worker?.fullName || 'Tài khoản của tôi'}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                    {email}
                                </p>
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="rounded-md bg-[#e8edf8] px-2 py-1 text-xs font-medium text-[#172b47]">
                                Vai trò: Người lao động
                            </span>
                        </div>

                        <div className="mt-4 space-y-3 border-t border-slate-200 pt-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab('Thông tin cá nhân');
                                    setIsEditingProfile(false);
                                }}
                                className="w-full text-left text-sm font-medium text-[#172b47] hover:text-[#1e3a8a] cursor-pointer"
                            >
                                Chỉnh sửa thông tin
                            </button>

                            {logoutButton}
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main */}
            {/* Main */}
            <main className="min-w-0 flex-1">
                {activeTab === 'Thông tin cá nhân' ? (
                    <>
                        {/* Header hồ sơ */}
                        <header className="border-b border-slate-200 bg-white px-6 py-5">
                            <h2 className="text-xl font-semibold text-[#172b47]">
                                Thông tin cá nhân
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Quản lý thông tin tài khoản và thông tin cá nhân
                            </p>
                        </header>

                        <div className="space-y-6 p-6">
                            {/* Hai cột thông tin */}
                            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                                {/* Cột trái: Thông tin tài khoản */}
                                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                                    <h3 className="mb-5 text-lg font-semibold text-[#172b47]">
                                        Thông tin tài khoản
                                    </h3>

                                    <div className="space-y-5">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Email tài khoản
                                            </label>
                                            <input
                                                value={email}
                                                disabled
                                                className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Mật khẩu
                                            </label>

                                            <div className="flex gap-2">
                                                <input
                                                    value="••••••••••••"
                                                    disabled
                                                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setIsChangingPassword(!isChangingPassword)}
                                                    className="shrink-0 rounded-lg border border-[#172b47] px-4 py-2 text-sm font-medium text-[#172b47] hover:bg-slate-50 cursor-pointer"
                                                >
                                                    Đổi mật khẩu
                                                </button>
                                            </div>
                                        </div>

                                        {isChangingPassword && (
                                            <div className="space-y-4 rounded-lg bg-slate-50 p-4">
                                                <h4 className="font-medium text-slate-800">
                                                    Thay đổi mật khẩu
                                                </h4>

                                                {/* Mật khẩu hiện tại */}
                                                <div className="relative">
                                                    <input
                                                        type={showPasswords.currentPassword ? 'text' : 'password'}
                                                        value={passwordForm.currentPassword}
                                                        onChange={(e) =>
                                                            setPasswordForm((prev) => ({
                                                                ...prev,
                                                                currentPassword: e.target.value,
                                                            }))
                                                        }
                                                        placeholder="Mật khẩu hiện tại"
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-[#172b47]"
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowPasswords((prev) => ({
                                                                ...prev,
                                                                currentPassword: !prev.currentPassword,
                                                            }))
                                                        }
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#172b47] cursor-pointer"
                                                    >
                                                        {showPasswords.currentPassword ? (
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                                                                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" strokeLinecap="round" />
                                                                <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.2 9 7-.3 1.2-1.1 2.5-2.2 3.6M6.2 6.2C4 7.6 2.5 9.7 2 12c.7 2.8 4 7 10 7 1.2 0 2.3-.2 3.3-.6" strokeLinecap="round" strokeLinejoin="round" />
                                                            </svg>
                                                        ) : (
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                                                                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" strokeLinejoin="round" />
                                                                <circle cx="12" cy="12" r="3" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>

                                                {/* Mật khẩu mới */}
                                                <div className="relative">
                                                    <input
                                                        type={showPasswords.newPassword ? 'text' : 'password'}
                                                        value={passwordForm.newPassword}
                                                        onChange={(e) =>
                                                            setPasswordForm((prev) => ({
                                                                ...prev,
                                                                newPassword: e.target.value,
                                                            }))
                                                        }
                                                        placeholder="Mật khẩu mới"
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-[#172b47]"
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowPasswords((prev) => ({
                                                                ...prev,
                                                                newPassword: !prev.newPassword,
                                                            }))
                                                        }
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#172b47] cursor-pointer"
                                                    >
                                                        {showPasswords.newPassword ? (
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                                                                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" strokeLinecap="round" />
                                                                <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.2 9 7-.3 1.2-1.1 2.5-2.2 3.6M6.2 6.2C4 7.6 2.5 9.7 2 12c.7 2.8 4 7 10 7 1.2 0 2.3-.2 3.3-.6" strokeLinecap="round" strokeLinejoin="round" />
                                                            </svg>
                                                        ) : (
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                                                                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" strokeLinejoin="round" />
                                                                <circle cx="12" cy="12" r="3" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>

                                                {/* Xác nhận mật khẩu */}
                                                <div className="relative">
                                                    <input
                                                        type={showPasswords.confirmPassword ? 'text' : 'password'}
                                                        value={passwordForm.confirmPassword}
                                                        onChange={(e) =>
                                                            setPasswordForm((prev) => ({
                                                                ...prev,
                                                                confirmPassword: e.target.value,
                                                            }))
                                                        }
                                                        placeholder="Xác nhận mật khẩu mới"
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-[#172b47]"
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowPasswords((prev) => ({
                                                                ...prev,
                                                                confirmPassword: !prev.confirmPassword,
                                                            }))
                                                        }
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#172b47] cursor-pointer"
                                                    >
                                                        {showPasswords.confirmPassword ? (
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                                                                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" strokeLinecap="round" />
                                                                <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.2 9 7-.3 1.2-1.1 2.5-2.2 3.6M6.2 6.2C4 7.6 2.5 9.7 2 12c.7 2.8 4 7 10 7 1.2 0 2.3-.2 3.3-.6" strokeLinecap="round" strokeLinejoin="round" />
                                                            </svg>
                                                        ) : (
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                                                                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" strokeLinejoin="round" />
                                                                <circle cx="12" cy="12" r="3" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>

                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setIsChangingPassword(false);
                                                            setPasswordForm({
                                                                currentPassword: '',
                                                                newPassword: '',
                                                                confirmPassword: '',
                                                            });
                                                            setShowPasswords({
                                                                currentPassword: false,
                                                                newPassword: false,
                                                                confirmPassword: false,
                                                            });
                                                        }}
                                                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm cursor-pointer hover:bg-slate-50"
                                                    >
                                                        Hủy
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={changePassword}
                                                        disabled={isSubmittingPassword}
                                                        className="rounded-lg bg-[#172b47] px-4 py-2 text-sm font-medium text-white hover:bg-[#1e3a8a] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                                                    >
                                                        {isSubmittingPassword ? 'Đang xử lý...' : 'Xác nhận'}
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Vai trò
                                            </label>
                                            <input
                                                value="Người lao động"
                                                disabled
                                                className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Trạng thái tài khoản
                                            </label>
                                            <input
                                                value={
                                                    worker?.user?.active
                                                        ? 'Đang hoạt động'
                                                        : 'Tạm khóa'
                                                }
                                                disabled
                                                className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500"
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* Cột phải: Thông tin cá nhân */}
                                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                        <h3 className="text-lg font-semibold text-[#172b47]">
                                            Thông tin cá nhân
                                        </h3>

                                        {!isEditingProfile && (
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingProfile(true)}
                                                className="text-sm font-medium text-[#172b47] hover:text-[#1e3a8a] cursor-pointer"
                                            >
                                                Chỉnh sửa
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-5">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Mã người lao động
                                            </label>
                                            <input
                                                value={profile.code}
                                                disabled
                                                className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Họ và tên <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                name="fullName"
                                                value={profile.fullName}
                                                onChange={(e) => {
                                                    handleProfileChange(e);
                                                    setProfileErrors(prev => ({
                                                        ...prev,
                                                        fullName: '',
                                                    }));
                                                }}
                                                disabled={!isEditingProfile}
                                                className={`w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#172b47] disabled:bg-slate-100 disabled:text-slate-500 ${profileErrors.fullName ? 'border-red-500' : 'border-slate-200'
                                                    }`}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Số điện thoại <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                name="phone"
                                                type="tel"
                                                inputMode="numeric"
                                                maxLength={10}
                                                value={profile.phone}
                                                onChange={(e) => {
                                                    handleProfileChange(e);
                                                    setProfileErrors(prev => ({
                                                        ...prev,
                                                        phone: '',
                                                    }));
                                                }}
                                                disabled={!isEditingProfile}
                                                className={`w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#172b47] disabled:bg-slate-100 disabled:text-slate-500 ${profileErrors.phone ? 'border-red-500' : 'border-slate-200'
                                                    }`}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                Khu vực
                                            </label>
                                            <input
                                                name="area"
                                                value={profile.area}
                                                onChange={handleProfileChange}
                                                disabled={!isEditingProfile}
                                                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#172b47] disabled:bg-slate-100 disabled:text-slate-500"
                                            />
                                        </div>
                                    </div>

                                    {isEditingProfile && (
                                        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
                                            <button
                                                type="button"
                                                onClick={cancelProfileEdit}
                                                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                                            >
                                                Hủy
                                            </button>

                                            <button
                                                type="button"
                                                onClick={saveProfile}
                                                className="rounded-lg bg-[#172b47] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1e3a8a] cursor-pointer"
                                            >
                                                Lưu thông tin
                                            </button>
                                        </div>
                                    )}
                                </section>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <header className="border-b border-slate-200 bg-white px-6 py-5">
                            <h2 className="text-xl font-semibold">{activeTab}</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Theo dõi và phản hồi công việc được giao
                            </p>
                        </header>

                        <div className="space-y-6 p-6">
                            {/* Statistics */}
                            {activeTab === 'Tổng quan' && (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                    {[
                                        { label: 'Tổng công việc', value: tasks.length },
                                        { label: 'Chờ xử lý', value: pending },
                                        { label: 'Đang thực hiện', value: doing },
                                        { label: 'Đã hoàn thành', value: completed },
                                    ].map((item) => (
                                        <div
                                            key={item.label}
                                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                                        >
                                            <p className="text-sm text-slate-500">{item.label}</p>
                                            <p className="mt-3 text-3xl font-bold text-slate-800">
                                                {item.value}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Task list */}
                            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h3 className="font-semibold text-slate-900">
                                            {activeTab === 'Tổng quan' ? 'Công việc gần đây' : activeTab}
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Danh sách công việc được giao cho bạn
                                        </p>
                                    </div>

                                    {activeTab === 'Tổng quan' && (
                                        <a
                                            href="#"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setActiveTab('Công việc của tôi');
                                                setCurrentPage(1);
                                            }}
                                            className="text-sm font-medium text-[#172b47] hover:text-[#1e3a8a]"
                                        >
                                            Xem tất cả →
                                        </a>
                                    )}
                                </div>

                                <div className="space-y-3">
                                    {loading ? (
                                        <p className="py-8 text-center text-sm text-slate-500">
                                            Đang tải danh sách công việc...
                                        </p>
                                    ) : error ? (
                                        <p className="py-8 text-center text-sm text-red-500">
                                            {error}
                                        </p>
                                    ) : visibleTasks.length === 0 ? (
                                        <p className="py-8 text-center text-sm text-slate-500">
                                            Không có công việc nào.
                                        </p>
                                    ) : (
                                        visibleTasks.map((task) => (
                                            <div
                                                key={task.id}
                                                className="rounded-xl border border-slate-200 p-4"
                                            >
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <div>
                                                        <p className="text-xs text-slate-400">{task.code}</p>
                                                        <h4 className="mt-1 font-semibold">{task.title}</h4>
                                                        <p className="mt-1 text-sm text-slate-500">
                                                            {task.type} · {task.location}
                                                        </p>
                                                        <p className="mt-2 text-xs text-slate-500">
                                                            Hạn hoàn thành: {new Date(task.dueDate).toLocaleDateString('vi-VN')}
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-col items-start gap-3">
                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass(task.status)}`}
                                                        >
                                                            {task.status}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedTask(task);
                                                            setModalMode('detail');
                                                        }}
                                                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm hover:bg-slate-50 cursor-pointer"
                                                    >
                                                        Chi tiết
                                                    </button>
                                                    {task.status === 'Chờ xử lý' && (
                                                        <>
                                                            <button
                                                                onClick={() => acceptTask(task.id)}
                                                                disabled={updatingTaskId === task.id}
                                                                className="rounded-lg bg-[#172b47] px-4 py-2 text-sm font-medium text-white hover:bg-[#1e3a8a] cursor-pointer"
                                                            >
                                                                {updatingTaskId === task.id ? 'Đang xử lý...' : 'Nhận việc'}
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedTask(task);
                                                                    setModalMode('reject');
                                                                    setRejectReason('');
                                                                }}
                                                                className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                                                            >
                                                                Từ chối
                                                            </button>
                                                        </>
                                                    )}

                                                    {task.status === 'Đang thực hiện' && (
                                                        <button
                                                            onClick={() => completeTask(task.id)}
                                                            disabled={updatingTaskId === task.id}
                                                            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 cursor-pointer"
                                                        >
                                                            {updatingTaskId === task.id ? 'Đang xử lý...' : 'Báo hoàn thành'}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </section>

                            {/* Pagination */}
                            {activeTab === 'Công việc của tôi' && totalPages > 1 && (
                                <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
                                    <p className="text-sm text-slate-500">
                                        Trang {currentPage} / {totalPages}
                                    </p>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCurrentPage((prev) => Math.max(1, prev - 1))
                                            }
                                            disabled={currentPage === 1}
                                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                                        >
                                            Trước
                                        </button>

                                        {Array.from(
                                            { length: totalPages },
                                            (_, index) => index + 1,
                                        ).map((page) => (
                                            <button
                                                key={page}
                                                type="button"
                                                onClick={() => setCurrentPage(page)}
                                                className={`rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${currentPage === page
                                                    ? 'bg-[#172b47] text-white'
                                                    : 'border border-slate-200 hover:bg-slate-50'
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCurrentPage((prev) =>
                                                    Math.min(totalPages, prev + 1),
                                                )
                                            }
                                            disabled={currentPage === totalPages}
                                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Sau
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </main>

            {/* Modal */}
            {selectedTask && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">
                                {modalMode === 'detail' ? 'Chi tiết công việc' : 'Từ chối công việc'}
                            </h3>

                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedTask(null);
                                    setRejectReason('');
                                }}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-xl text-slate-500 hover:bg-red-50 hover:text-red-500 cursor-pointer"
                                aria-label="Đóng"
                            >
                                ×
                            </button>
                        </div>

                        {modalMode === 'detail' ? (
                            <>
                                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">

                                    {/* Mã công việc */}
                                    <div>
                                        <p className="text-sm text-slate-500">Mã công việc</p>
                                        <p className="mt-1 font-medium">{selectedTask.code}</p>
                                    </div>

                                    {/* Tên công việc */}
                                    <div>
                                        <p className="text-sm text-slate-500">Tên công việc</p>
                                        <p className="mt-1 font-medium">{selectedTask.title}</p>
                                    </div>

                                    {/* Mô tả */}
                                    <div className="sm:col-span-2">
                                        <p className="text-sm text-slate-500">Mô tả công việc</p>
                                        <div className="mt-1 min-h-16 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm">
                                            {selectedTask.description || 'Không có mô tả'}
                                        </div>
                                    </div>

                                    {/* Loại dịch vụ */}
                                    <div>
                                        <p className="text-sm text-slate-500">Loại dịch vụ</p>
                                        <p className="mt-1 font-medium">
                                            {selectedTask.type || 'Chưa xác định'}
                                        </p>
                                    </div>

                                    {/* Người phụ trách */}
                                    <div>
                                        <p className="text-sm text-slate-500">Người phụ trách</p>
                                        <p className="mt-1 font-medium">
                                            {worker?.fullName || 'Chưa phân công'}
                                        </p>
                                    </div>

                                    {/* Số điện thoại */}
                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Số điện thoại người phụ trách
                                        </p>
                                        <p className="mt-1 font-medium">
                                            {worker?.phone || 'Chưa có thông tin'}
                                        </p>
                                    </div>

                                    {/* Chuyên môn */}
                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Chuyên môn người phụ trách
                                        </p>
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {worker?.skills?.length ? (
                                                worker.skills.map((skill) => (
                                                    <span
                                                        key={skill.id}
                                                        className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700"
                                                    >
                                                        {skill.name}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-sm text-slate-400">
                                                    Chưa xác định
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Khu vực */}
                                    <div>
                                        <p className="text-sm text-slate-500">Khu vực làm việc</p>
                                        <p className="mt-1 font-medium">
                                            {selectedTask.location || 'Chưa xác định'}
                                        </p>
                                    </div>

                                    {/* Độ ưu tiên */}
                                    <div>
                                        <p className="text-sm text-slate-500">Độ ưu tiên</p>
                                        <p className="mt-1 font-medium">
                                            {{
                                                LOW: 'Thấp',
                                                NORMAL: 'Bình thường',
                                                HIGH: 'Cao',
                                                URGENT: 'Khẩn cấp',
                                            }[selectedTask.priority || ''] || 'Chưa xác định'}
                                        </p>
                                    </div>

                                    {/* Ngày bắt đầu */}
                                    <div>
                                        <p className="text-sm text-slate-500">Ngày bắt đầu</p>
                                        <p className="mt-1 font-medium">
                                            {selectedTask.startDate
                                                ? new Date(selectedTask.startDate).toLocaleDateString('vi-VN')
                                                : 'Chưa xác định'}
                                        </p>
                                    </div>

                                    {/* Hạn hoàn thành */}
                                    <div>
                                        <p className="text-sm text-slate-500">Hạn hoàn thành</p>
                                        <p className="mt-1 font-medium">
                                            {selectedTask.dueDate
                                                ? new Date(selectedTask.dueDate).toLocaleDateString('vi-VN')
                                                : 'Chưa xác định'}
                                        </p>
                                    </div>

                                    {/* Trạng thái và lý do từ chối */}
                                    <div className="sm:col-span-2">
                                        <p className="mb-2 text-sm text-slate-500">Trạng thái</p>

                                        <div className="flex flex-wrap items-start gap-3">
                                            {/* Badge trạng thái */}
                                            <span
                                                className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${statusClass(selectedTask.status)}`}
                                            >
                                                {selectedTask.status}
                                            </span>

                                            {/* Lý do từ chối */}
                                            {selectedTask.status === 'Đã từ chối' && (
                                                <div className="min-w-0 flex-1 rounded-lg border border-red-200 bg-red-50 px-4 py-2">
                                                    <p className="text-xs font-semibold text-red-700">
                                                        Lý do từ chối công việc
                                                    </p>

                                                    {selectedTask.feedbacks?.length ? (
                                                        selectedTask.feedbacks.map((feedback) => (
                                                            <div key={feedback.id} className="mt-1">
                                                                <p className="text-sm font-medium text-red-700">
                                                                    {feedback.reason}
                                                                </p>

                                                                {feedback.content && (
                                                                    <p className="mt-1 whitespace-pre-wrap text-sm text-red-600">
                                                                        {feedback.content}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            Chưa có thông tin lý do từ chối.
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                                    {selectedTask.status === 'Chờ xử lý' && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setModalMode('reject');
                                                    setRejectReason('');
                                                }}
                                                className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                                            >
                                                Từ chối
                                            </button>

                                            <button
                                                type="button"
                                                onClick={async () => {
                                                    const success = await acceptTask(selectedTask.id);

                                                    if (success) {
                                                        setSelectedTask(null);
                                                    }
                                                }}
                                                disabled={updatingTaskId === selectedTask.id}
                                                className="rounded-lg bg-[#172b47] px-4 py-2 text-sm font-medium text-white hover:bg-[#1e3a8a] cursor-pointer"
                                            >
                                                {updatingTaskId === selectedTask.id ? 'Đang xử lý...' : 'Nhận việc'}
                                            </button>
                                        </>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setSelectedTask(null)}
                                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm hover:bg-slate-50 cursor-pointer"
                                    >
                                        Đóng
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="mt-5">
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Lý do từ chối công việc
                                        <span className="text-red-500"> *</span>
                                    </label>

                                    <textarea
                                        value={rejectReason}
                                        onChange={(e) => setRejectReason(e.target.value)}
                                        rows={4}
                                        placeholder="Nhập lý do bạn không thể nhận công việc này..."
                                        className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#172b47]"
                                    />
                                </div>

                                <div className="mt-6 flex justify-end gap-2 border-t border-slate-200 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedTask(null);
                                            setRejectReason('');
                                        }}
                                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm hover:bg-slate-50 cursor-pointer"
                                    >
                                        Hủy
                                    </button>

                                    <button
                                        type="button"
                                        onClick={rejectTask}
                                        disabled={updatingTaskId === selectedTask.id}
                                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 cursor-pointer"
                                    >
                                        {updatingTaskId === selectedTask.id
                                            ? 'Đang xử lý...'
                                            : 'Xác nhận từ chối'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
