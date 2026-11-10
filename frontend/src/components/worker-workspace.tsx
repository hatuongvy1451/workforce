'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Toast from '@/components/toast';
import { passwordRules, isValidEmail } from '@/lib/validation';

export type Worker = {
    id: string;
    code: string;
    name: string;
    email: string;
    phone: string;
    area: string;
    status: 'ACTIVE' | 'SUSPENDED';
    skills: string[];
    skillIds: string[];
};

export type Skill = {
    id: number;
    code: string;
    name: string;
};

type Props = {
    workers: Worker[];
    skills: Skill[];
    loading: boolean;
    error: string;
    onRefresh: () => Promise<void>;
};

type WorkerStatus = 'ACTIVE' | 'SUSPENDED';

const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#172b4d] focus:ring-2 focus:ring-slate-200';

const buttonClass =
    'inline-flex items-center justify-center rounded-lg bg-[#172b4d] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#243c63] disabled:cursor-not-allowed disabled:opacity-50';

const secondaryButtonClass =
    'rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50';

export default function WorkerWorkspace({
    workers,
    skills,
    loading,
    error,
    onRefresh,
}: Props) {
    const [filters, setFilters] = useState({
        code: '',
        name: '',
        skill: '',
        phone: '',
        area: '',
        status: '' as '' | WorkerStatus,
    });

    const [showForm, setShowForm] = useState(false);
    const [editingWorker, setEditingWorker] = useState<string | null>(null);

    const [workerCode, setWorkerCode] = useState('');
    const [workerName, setWorkerName] = useState('');
    const [workerArea, setWorkerArea] = useState('');
    const [workerPhone, setWorkerPhone] = useState('');
    const [workerSkills, setWorkerSkills] = useState<string[]>([]);

    const [workerEmail, setWorkerEmail] = useState('');
    const [workerPassword, setWorkerPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [toast, setToast] = useState<{
        message: string;
        type: 'success' | 'error';
    } | null>(null);

    const filteredWorkers = workers.filter((worker) => {
        const keyword = (value: string) => value.toLowerCase().trim();

        return (
            worker.code.toLowerCase().includes(keyword(filters.code)) &&
            worker.name.toLowerCase().includes(keyword(filters.name)) &&
            worker.skills.join(', ').toLowerCase().includes(keyword(filters.skill)) &&
            worker.phone.toLowerCase().includes(keyword(filters.phone)) &&
            worker.area.toLowerCase().includes(keyword(filters.area)) &&
            (
                (!filters.status || worker.status === filters.status)
            )
        );
    });

    // Phân trang
    const PAGE_SIZE = 10;

    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.ceil(filteredWorkers.length / PAGE_SIZE) || 1;

    // Đảm bảo trang hiện tại không vượt quá tổng số trang
    const page = Math.min(currentPage, totalPages);

    const paginatedWorkers = filteredWorkers.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE,
    );

    // Khi thay đổi bộ lọc, quay về trang đầu tiên
    useEffect(() => {
        setCurrentPage(1);
    }, [filters]);

    // Khi xóa dữ liệu khiến tổng số trang giảm
    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // Đóng và reset form
    function closeForm() {
        setShowForm(false);
        setEditingWorker(null);
        setWorkerCode('');
        setWorkerName('');
        setWorkerArea('');
        setWorkerPhone('');
        setWorkerSkills([]);
        setFormError('');
        setWorkerEmail('');
        setWorkerPassword('');
        setConfirmPassword('');
    }

    // Mở form thêm người lao động
    function openCreateForm() {
        closeForm();
        setShowForm(true);
    }

    // Mở form sửa người lao động
    function openEditForm(worker: Worker) {
        setEditingWorker(worker.id);
        setWorkerCode(worker.code);
        setWorkerName(worker.name);
        setWorkerArea(
            worker.area === 'Chưa xác định' ? '' : worker.area,
        );
        setWorkerPhone(worker.phone);
        setWorkerSkills(worker.skillIds);
        setWorkerEmail(worker.email || '');
        setFormError('');
        setShowForm(true);
    }

    // Lưu người lao động
    async function saveWorker(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (editingWorker === null) {
            if (!workerName.trim()) {
                setToast({ message: 'Vui lòng nhập họ và tên.', type: 'error' });
                return;
            }

            if (!workerPhone.trim()) {
                setToast({ message: 'Vui lòng nhập số điện thoại.', type: 'error' });
                return;
            }

            if (workerSkills.length === 0) {
                setToast({ message: 'Vui lòng chọn ít nhất 1 chuyên môn.', type: 'error' });
                return;
            }

            if (!workerEmail.trim()) {
                setToast({ message: 'Vui lòng nhập email.', type: 'error' });
                return;
            }

            if (!isValidEmail(workerEmail)) {
                setToast({ message: 'Email không hợp lệ.', type: 'error' });
                return;
            }

            const invalidRule = passwordRules.find(
                (rule) => !rule.test(workerPassword),
            );

            if (invalidRule) {
                setToast({ message: 'Mật khẩu chưa đáp ứng đủ điều kiện.', type: 'error' });
                return;
            }

            if (workerPassword !== confirmPassword) {
                setToast({ message: 'Mật khẩu xác nhận không khớp.', type: 'error' });
                return;
            }
        }

        const isEditing = editingWorker !== null;

        const payload = {
            fullName: workerName.trim(),
            phone: workerPhone.trim(),
            area: workerArea.trim() || null,
            skillIds: workerSkills.map(Number),
            email: workerEmail.trim(),
            password: workerPassword,
        };

        try {
            setSaving(true);
            setFormError('');

            const response = await fetch(
                isEditing
                    ? `/api/workers/${editingWorker}`
                    : '/api/workers',
                {
                    method: isEditing ? 'PATCH' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(
                        isEditing
                            ? {
                                fullName: payload.fullName,
                                phone: payload.phone,
                                area: payload.area,
                                skillIds: payload.skillIds,
                            }
                            : payload,
                    ),
                },
            );

            const data = await response.json();

            if (!response.ok) {
                setToast({
                    message: Array.isArray(data.message)
                        ? data.message.join('\n')
                        : data.message || 'Không thể lưu thông tin người lao động.',
                    type: 'error',
                });
                return;
            }

            setToast({
                message: isEditing
                    ? 'Cập nhật người lao động thành công.'
                    : 'Thêm người lao động thành công.',
                type: 'success',
            });

            await onRefresh();
            closeForm();
        } catch (error) {
            setToast({
                message: error instanceof Error
                    ? error.message
                    : 'Đã xảy ra lỗi khi lưu người lao động.',
                type: 'error',
            });
        } finally {
            setSaving(false);
        }
    }

    // Xóa người lao động
    async function deleteWorker(id: string) {
        const confirmed = window.confirm(
            'Bạn có chắc chắn muốn xóa người lao động này không?',
        );

        if (!confirmed) return;

        try {
            const response = await fetch(`/api/workers/${id}`, {
                method: 'DELETE',
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setToast({
                    message: Array.isArray(data.message)
                        ? data.message.join('\n')
                        : data.message || 'Không thể xóa người lao động.',
                    type: 'error',
                });
                return;
            }

            setToast({
                message: 'Xóa người lao động thành công.',
                type: 'success',
            });


            await onRefresh();
        } catch (error) {
            setToast({
                message: error instanceof Error
                    ? error.message
                    : 'Đã xảy ra lỗi khi xóa người lao động.',
                type: 'error',
            });
        }
    }

    return (
        <>
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="font-bold text-slate-900">
                            Quản lý người lao động
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Thêm và quản lý hồ sơ người lao động.
                        </p>
                    </div>

                    <button
                        type="button"
                        className={`${buttonClass} cursor-pointer`}
                        onClick={openCreateForm}
                    >
                        + Thêm người lao động
                    </button>
                </div>

                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-slate-700">
                            Tìm kiếm theo thông tin
                        </h4>

                        <button
                            type="button"
                            onClick={() =>
                                setFilters({
                                    code: '',
                                    name: '',
                                    skill: '',
                                    phone: '',
                                    area: '',
                                    status: '',
                                })
                            }
                            className="text-xs font-medium text-slate-600 hover:underline cursor-pointer"
                        >
                            Xóa bộ lọc
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <input
                            className={inputClass}
                            placeholder="Tìm theo mã số..."
                            value={filters.code}
                            onChange={(e) =>
                                setFilters({ ...filters, code: e.target.value })
                            }
                        />

                        <input
                            className={inputClass}
                            placeholder="Tìm theo họ và tên..."
                            value={filters.name}
                            onChange={(e) =>
                                setFilters({ ...filters, name: e.target.value })
                            }
                        />

                        <input
                            className={inputClass}
                            placeholder="Tìm theo chuyên môn..."
                            value={filters.skill}
                            onChange={(e) =>
                                setFilters({ ...filters, skill: e.target.value })
                            }
                        />

                        <input
                            className={inputClass}
                            placeholder="Tìm theo số điện thoại..."
                            value={filters.phone}
                            onChange={(e) =>
                                setFilters({ ...filters, phone: e.target.value })
                            }
                        />

                        <input
                            className={inputClass}
                            placeholder="Tìm theo khu vực..."
                            value={filters.area}
                            onChange={(e) =>
                                setFilters({ ...filters, area: e.target.value })
                            }
                        />

                        <select
                            className={`${inputClass} cursor-pointer`}
                            value={filters.status}
                            onChange={(e) =>
                                setFilters({ ...filters, status: e.target.value as '' | WorkerStatus, })
                            }
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="ACTIVE">Đang hoạt động</option>
                            <option value="SUSPENDED">Tạm ngưng</option>
                        </select>
                    </div>
                </div>

                <div className="mt-5 overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs text-slate-500">
                            <tr>
                                <th className="p-3">ID</th>
                                <th className="p-3">Mã số</th>
                                <th className="p-3">Họ và tên</th>
                                <th className="p-3">Chuyên môn</th>
                                <th className="p-3">Số điện thoại</th>
                                <th className="p-3">Khu vực</th>
                                <th className="p-3">Trạng thái</th>
                                <th className="p-3">Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="py-5 text-center text-slate-500">
                                        Đang tải danh sách người lao động...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={8} className="py-5 text-center text-red-500">
                                        {error}
                                    </td>
                                </tr>
                            ) : filteredWorkers.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="p-5 text-center text-slate-400">
                                        Chưa có người lao động nào.
                                    </td>
                                </tr>
                            ) : (
                                paginatedWorkers.map((worker) => (
                                    <tr
                                        key={worker.id}
                                        className="border-b border-slate-100"
                                    >
                                        <td className="p-3 font-medium">{worker.id}</td>
                                        <td className="p-3">{worker.code}</td>
                                        <td className="p-3">{worker.name}</td>
                                        <td className="p-3">
                                            {worker.skills?.length
                                                ? worker.skills.join(', ')
                                                : 'Chưa xác định'}
                                        </td>
                                        <td className="p-3">{worker.phone || '-'}</td>
                                        <td className="p-3">{worker.area || '-'}</td>
                                        <td className="p-3">
                                            {worker.status === 'ACTIVE'
                                                ? 'Đang hoạt động'
                                                : 'Tạm ngưng'}
                                        </td>
                                        <td className="p-3">
                                            <div className="flex gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(worker)}
                                                    className="text-[#172b4d] hover:underline cursor-pointer"
                                                >
                                                    Sửa
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => deleteWorker(worker.id)}
                                                    className="text-red-600 hover:underline cursor-pointer"
                                                >
                                                    Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {/* Pagination */}
                    {!loading && !error && filteredWorkers.length > 0 && totalPages > 1 && (
                        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">

                            {/* Thông tin số lượng */}
                            <p className="text-sm text-slate-500">
                                Hiển thị{' '}
                                <span className="font-medium text-slate-700">
                                    {(page - 1) * PAGE_SIZE + 1}
                                </span>
                                {' - '}
                                <span className="font-medium text-slate-700">
                                    {Math.min(page * PAGE_SIZE, filteredWorkers.length)}
                                </span>
                                {' / '}
                                <span className="font-medium text-slate-700">
                                    {filteredWorkers.length}
                                </span>
                                {' người lao động'}
                            </p>

                            {/* Các nút chuyển trang */}
                            <div className="flex items-center gap-1.5">

                                <button
                                    type="button"
                                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                                    disabled={page === 1}
                                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:border-[#172b4d] hover:text-[#172b4d] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600"
                                >
                                    Trước
                                </button>

                                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                                    (pageNumber) => (
                                        <button
                                            key={pageNumber}
                                            type="button"
                                            onClick={() => setCurrentPage(pageNumber)}
                                            className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition cursor-pointer ${page === pageNumber
                                                ? 'bg-[#172b4d] text-white'
                                                : 'border border-slate-200 bg-white text-slate-600 hover:border-[#172b4d] hover:text-[#172b4d]'
                                                }`}
                                        >
                                            {pageNumber}
                                        </button>
                                    ),
                                )}

                                <button
                                    type="button"
                                    onClick={() =>
                                        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                                    }
                                    disabled={page === totalPages}
                                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:border-[#172b4d] hover:text-[#172b4d] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600"
                                >
                                    Sau
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Worker form */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
                    <form
                        onSubmit={saveWorker}
                        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900">
                                {editingWorker !== null
                                    ? 'Chỉnh sửa hồ sơ'
                                    : 'Thêm người lao động'}
                            </h3>

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={saving}
                                className="w-8 h-8 flex items-center justify-center rounded-full text-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                            >
                                ×
                            </button>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">

                            {/* Cột trái: Thông tin người lao động */}
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-[#172b4d]">
                                        Thông tin người lao động
                                    </h4>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Thông tin cá nhân người lao động
                                    </p>
                                </div>

                                {editingWorker === null && (
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Mã số
                                        </label>
                                        <input
                                            className={`${inputClass} cursor-not-allowed bg-slate-100 text-slate-500`}
                                            value={editingWorker ? workerCode : 'Tự động tạo khi lưu'}
                                            disabled
                                            readOnly
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Họ và tên <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        className={inputClass}
                                        required
                                        value={workerName}
                                        onChange={(e) => setWorkerName(e.target.value)}
                                        placeholder="Nhập họ và tên"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Chuyên môn <span className="text-red-500">*</span>
                                    </label>

                                    <details className="relative">
                                        <summary className={`${inputClass} flex cursor-pointer list-none items-center justify-between`}>
                                            <span className="truncate">
                                                {workerSkills.length > 0
                                                    ? skills
                                                        .filter((skill) =>
                                                            workerSkills.includes(String(skill.id)),
                                                        )
                                                        .map((skill) => skill.name)
                                                        .join(', ') || 'Không tìm thấy chuyên môn'
                                                    : 'Chọn chuyên môn'}
                                            </span>
                                        </summary>

                                        <div className="absolute z-20 mt-1 max-h-40 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
                                            {skills.map((skill) => (
                                                <label
                                                    key={skill.id}
                                                    className="flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-sm hover:bg-slate-100"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={workerSkills.includes(String(skill.id))}
                                                        onChange={(e) => {
                                                            const id = String(skill.id);

                                                            setWorkerSkills((prev) =>
                                                                e.target.checked
                                                                    ? [...prev, id]
                                                                    : prev.filter((item) => item !== id),
                                                            );
                                                        }}
                                                    />
                                                    {skill.name}
                                                </label>
                                            ))}
                                        </div>
                                    </details>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Số điện thoại <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        className={inputClass}
                                        required
                                        value={workerPhone}
                                        onChange={(e) => setWorkerPhone(e.target.value)}
                                        placeholder="Nhập số điện thoại"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Khu vực
                                    </label>
                                    <input
                                        className={inputClass}
                                        value={workerArea}
                                        onChange={(e) => setWorkerArea(e.target.value)}
                                        placeholder="Nhập khu vực"
                                    />
                                </div>
                            </div>

                            {/* Cột phải: Tài khoản đăng nhập */}
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-[#172b4d]">
                                        Tài khoản đăng nhập
                                    </h4>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Thông tin tài khoản sử dụng để đăng nhập hệ thống.
                                    </p>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Email <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        type="email"
                                        className={inputClass}
                                        value={workerEmail}
                                        onChange={(e) => setWorkerEmail(e.target.value)}
                                        placeholder="Nhập địa chỉ email"
                                        required={editingWorker === null}
                                        disabled={editingWorker !== null}
                                    />

                                    {editingWorker !== null && (
                                        <p className="mt-1 text-xs text-slate-400">
                                            Email tài khoản hiện tại không thể thay đổi tại đây.
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                {editingWorker === null && (
                                    <>
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                                Mật khẩu <span className="text-red-500">*</span>
                                            </label>

                                            <div className="relative">
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    className={`${inputClass} pr-10`}
                                                    required
                                                    value={workerPassword}
                                                    onChange={(e) => setWorkerPassword(e.target.value)}
                                                    placeholder="Nhập mật khẩu"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                                                >
                                                    {showPassword ? (
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                                                d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.1A10.9 10.9 0 0112 5c5 0 9 4.5 10 7a11.8 11.8 0 01-3.2 4.5M6.2 6.2A12.5 12.5 0 002 12c1 2.5 5 7 10 7 1.3 0 2.5-.3 3.6-.8"
                                                            />
                                                        </svg>
                                                    ) : (
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                                                d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"
                                                            />
                                                            <circle cx="12" cy="12" r="3" strokeWidth="2" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>

                                            <ul className="mt-2 space-y-1">
                                                {passwordRules.map((rule, index) => {
                                                    const valid = rule.test(workerPassword);

                                                    return (
                                                        <li
                                                            key={index}
                                                            className={`flex items-center gap-2 text-xs ${valid ? 'text-green-600' : 'text-slate-400'
                                                                }`}
                                                        >
                                                            <span>{valid ? '✓' : '○'}</span>
                                                            {rule.label}
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>

                                        {/* Confirm password */}
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                                Xác nhận mật khẩu <span className="text-red-500">*</span>
                                            </label>

                                            <div className="relative">
                                                <input
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    className={`${inputClass} pr-10`}
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    placeholder="Nhập lại mật khẩu"
                                                    minLength={8}
                                                    required
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                                                >
                                                    {showConfirmPassword ? (
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                                                d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.1A10.9 10.9 0 0112 5c5 0 9 4.5 10 7a11.8 11.8 0 01-3.2 4.5M6.2 6.2A12.5 12.5 0 002 12c1 2.5 5 7 10 7 1.3 0 2.5-.3 3.6-.8"
                                                            />
                                                        </svg>
                                                    ) : (
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                                                d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"
                                                            />
                                                            <circle cx="12" cy="12" r="3" strokeWidth="2" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* Role */}
                                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-slate-700">
                                            Vai trò tài khoản
                                        </span>

                                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                                            WORKER
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs text-slate-500">
                                        Tài khoản được cấp quyền người lao động khi đăng nhập hệ thống.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {formError && (
                            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                                {formError}
                            </p>
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={saving}
                                className={`${secondaryButtonClass} cursor-pointer`}
                            >
                                Hủy
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className={`${buttonClass} cursor-pointer`}
                            >
                                Lưu hồ sơ
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}