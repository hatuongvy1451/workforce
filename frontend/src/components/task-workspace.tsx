'use client';

import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Toast from '@/components/toast';

type Status =
  | 'Chờ xử lý'
  | 'Đang thực hiện'
  | 'Đã từ chối'
  | 'Đã hoàn thành';

type ApiTask = {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  location?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  priority: string;
  status: string;

  serviceTypeId?: number | null;
  serviceType?: {
    id: number;
    name: string;
  } | null;

  skill?: {
    id: number;
    name: string;
  } | null;

  assignments?: {
    workerId: string;
    endedAt?: string | null;
    worker: {
      id: string;
      fullName: string;
    };
  }[];

  feedbacks?: {
    id: string;
    reason: string;
    content?: string | null;
    status: string;
    createdAt?: string;
  }[];
};

type Task = {
  id: number;
  code: string;
  title: string;
  description: string;
  type: string;
  serviceTypeId: number | null;
  worker: string;
  workerId: string;
  skillId: number | null;
  location: string;
  startDate: string;
  dueDate: string;
  priority: string;
  status: Status;
  feedbacks: {
    id: string;
    reason: string;
    content?: string | null;
    status: string;
    createdAt?: string;
  }[];
};

type Worker = {
  id: string;
  code: string;
  name: string;
  phone: string;
  area: string;
  status: 'ACTIVE' | 'SUSPENDED';
  skills: string[];
  skillIds: string[];
};

type ServiceType = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  active: boolean;
};

type Props = {
  workers: Worker[];
  serviceTypes: ServiceType[];
};

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#172b4d] focus:ring-2 focus:ring-slate-200';

const buttonClass =
  'inline-flex items-center justify-center rounded-lg bg-[#172b4d] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#243c63] disabled:cursor-not-allowed disabled:opacity-50';

const secondaryButtonClass =
  'rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50';

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
      <p className="text-sm font-medium text-slate-700">{message}</p>
    </div>
  );
}

function mapApiTask(item: ApiTask): Task {
  const assignment = item.assignments?.find(
    (assignment) => assignment.endedAt == null && assignment.worker,
  );

  return {
    id: Number(item.id),
    code: item.code || '',
    title: item.title || '',
    description: item.description || '',
    type: item.serviceType?.name || 'Chưa phân loại',
    serviceTypeId: item.serviceType?.id ?? item.serviceTypeId ?? null,
    worker: assignment?.worker.fullName || 'Chưa phân công',
    workerId: assignment?.worker.id || '',
    skillId:
      item.skill?.id && item.skill.id > 0
        ? Number(item.skill.id)
        : null,
    location: item.location || '',
    startDate: item.startDate || '',
    dueDate: item.dueDate || '',
    priority: item.priority || 'NORMAL',
    status:
      item.status === 'CLOSED'
        ? 'Đã hoàn thành'
        : item.status === 'ACCEPTED'
          ? 'Đang thực hiện'
          : item.status === 'REJECTED'
            ? 'Đã từ chối'
            : 'Chờ xử lý',
    feedbacks: item.feedbacks || [],
  };
}

export default function TaskWorkspace({
  workers,
  serviceTypes,
}: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState('');

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  // Bộ lọc
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTime, setFilterTime] = useState('');
  const [filterService, setFilterService] = useState('');
  const [filterWorker, setFilterWorker] = useState('');

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Form công việc
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<number | null>(null);

  const [taskCode, setTaskCode] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskType, setTaskType] = useState('');
  const [taskWorker, setTaskWorker] = useState('');
  const [taskSkill, setTaskSkill] = useState('');
  const [taskDue, setTaskDue] = useState('');
  const [taskLocation, setTaskLocation] = useState('');
  const [taskStartDate, setTaskStartDate] = useState('');
  const [taskPriority, setTaskPriority] = useState('NORMAL');

  // Tải danh sách công việc
  const fetchTasks = useCallback(async () => {
    try {
      setLoadingTasks(true);
      setTaskError('');

      const response = await fetch('/api/tasks', {
        method: 'GET',
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Không thể tải danh sách công việc');
      }

      const apiTasks: ApiTask[] = Array.isArray(data) ? data : [];
      setTasks(apiTasks.map(mapApiTask));
    } catch (error) {
      setTaskError(
        error instanceof Error
          ? error.message
          : 'Đã xảy ra lỗi khi tải công việc',
      );
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Mở form tạo mới
  function openCreateTask() {
    if (workers.length === 0) {
      setToast({
        message: 'Vui lòng thêm người lao động trước',
        type: 'error',
      });
      return;
    }

    closeTaskForm();
    setShowTaskForm(true);
  }

  // Mở form chỉnh sửa
  function openEditTask(task: Task) {
    setEditingTask(task.id);
    setTaskCode(task.code || '');
    setTaskTitle(task.title);
    setTaskDescription(task.description);
    setTaskType(task.serviceTypeId ? String(task.serviceTypeId) : '');
    setTaskWorker(task.workerId);
    setTaskSkill(task.skillId ? String(task.skillId) : '');
    setTaskDue(task.dueDate ? task.dueDate.slice(0, 10) : '');
    setTaskLocation(task.location);
    setTaskStartDate(task.startDate ? task.startDate.slice(0, 10) : '');
    setTaskPriority(task.priority);
    setShowTaskForm(true);
  }

  // Đóng và reset form
  function closeTaskForm() {
    setShowTaskForm(false);
    setEditingTask(null);
    setTaskCode('');
    setTaskTitle('');
    setTaskDescription('');
    setTaskType('');
    setTaskWorker('');
    setTaskSkill('');
    setTaskLocation('');
    setTaskStartDate('');
    setTaskDue('');
    setTaskPriority('NORMAL');
  }

  // Tạo hoặc cập nhật công việc
  async function saveTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!taskTitle.trim() || !taskType || !taskWorker || !taskDue) {
      setToast({
        message: 'Vui lòng nhập đầy đủ thông tin bắt buộc',
        type: 'error',
      });
      return;
    }

    try {
      const body = {
        ...(editingTask === null ? { code: `TASK-${Date.now()}` } : {}),
        title: taskTitle.trim(),
        description: taskDescription.trim() || null,
        serviceTypeId: Number(taskType),
        workerId: taskWorker,
        skillId: taskSkill ? Number(taskSkill) : null,
        location: taskLocation.trim() || null,
        startDate: taskStartDate || null,
        dueDate: taskDue || null,
        priority: taskPriority,
      };

      const url =
        editingTask !== null
          ? `/api/tasks/${editingTask}`
          : '/api/tasks';

      const response = await fetch(url, {
        method: editingTask !== null ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Không thể lưu công việc');
      }

      await fetchTasks();

      setToast({
        message: 'Lưu công việc thành công',
        type: 'success',
      });
      closeTaskForm();
    } catch (error) {
      console.error('Lỗi lưu công việc:', error);

      setToast({
        message: error instanceof Error
          ? error.message
          : 'Có lỗi xảy ra khi lưu công việc',
        type: 'error',
      });
    }
  }

  // Xóa công việc
  async function deleteTask(id: number) {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa công việc này không?',
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Không thể xóa công việc');
      }

      setTasks((old) => old.filter((task) => task.id !== id));
      setToast({
        message: 'Xóa công việc thành công',
        type: 'success',
      });
    } catch (error) {
      console.error('Lỗi xóa công việc:', error);

      setToast({
        message: error instanceof Error
          ? error.message
          : 'Đã xảy ra lỗi khi xóa công việc',
        type: 'error',
      });
    }
  }

  // Ngày dùng để lọc
  const currentDate = new Date();

  const todayString = [
    currentDate.getFullYear(),
    String(currentDate.getMonth() + 1).padStart(2, '0'),
    String(currentDate.getDate()).padStart(2, '0'),
  ].join('-');

  const next7Days = new Date(currentDate);
  next7Days.setDate(currentDate.getDate() + 7);

  const next7DaysString = [
    next7Days.getFullYear(),
    String(next7Days.getMonth() + 1).padStart(2, '0'),
    String(next7Days.getDate()).padStart(2, '0'),
  ].join('-');

  // Lọc công việc
  const filteredTasks = tasks.filter((task) => {
    const keyword = search.trim().toLowerCase();

    const matchSearch =
      task.title.toLowerCase().includes(keyword) ||
      task.code.toLowerCase().includes(keyword);

    const matchStatus =
      !filterStatus || task.status === filterStatus;

    const matchService =
      !filterService || task.type === filterService;

    const matchWorker =
      !filterWorker || task.workerId === filterWorker;

    const matchTime = (() => {
      if (!filterTime) return true;
      if (!task.dueDate) return false;

      const dueDate = task.dueDate.slice(0, 10);

      switch (filterTime) {
        case 'OVERDUE':
          return dueDate < todayString && task.status !== 'Đã hoàn thành';

        case 'TODAY':
          return dueDate === todayString;

        case 'NEXT_7_DAYS':
          return dueDate >= todayString && dueDate <= next7DaysString;

        default:
          return true;
      }
    })();

    return (
      matchSearch &&
      matchStatus &&
      matchService &&
      matchWorker &&
      matchTime
    );
  });

  const totalPages = Math.ceil(filteredTasks.length / pageSize);

  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus, filterTime, filterService, filterWorker]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Xuất CSV
  function exportTasks() {
    const priorityLabels: Record<string, string> = {
      LOW: 'Thấp',
      NORMAL: 'Bình thường',
      HIGH: 'Cao',
      URGENT: 'Khẩn cấp',
    };

    const formatDate = (date: string) => {
      if (!date) return '';

      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) return date;

      return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(parsedDate);
    };

    const rows = [
      [
        'ID',
        'Mã công việc',
        'Tên công việc',
        'Mô tả',
        'Loại dịch vụ',
        'Người phụ trách',
        'ID người phụ trách',
        'ID chuyên môn',
        'Địa điểm',
        'Ngày bắt đầu',
        'Hạn hoàn thành',
        'Mức độ ưu tiên',
        'Trạng thái',
      ],
      ...tasks.map((task) => [
        String(task.id),
        task.code || '',
        task.title || '',
        task.description || '',
        task.type || '',
        task.worker || '',
        task.workerId || '',
        task.skillId !== null ? String(task.skillId) : '',
        task.location || '',
        formatDate(task.startDate),
        formatDate(task.dueDate),
        priorityLabels[task.priority] || task.priority || '',
        task.status || '',
      ]),
    ];

    const csv =
      '\uFEFF' +
      rows
        .map((row) =>
          row
            .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
            .join(','),
        )
        .join('\r\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'danh-sach-cong-viec.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  return (
    <>
      {/* Task workspace */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">
              Quản lý công việc
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Theo dõi và phân công công việc
            </p>
          </div>

          <button
            type="button"
            className={`${buttonClass} cursor-pointer`}
            onClick={openCreateTask}
          >
            + Tạo công việc
          </button>
        </div>

        {/* Bộ lọc */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              className={inputClass}
              placeholder="Tìm theo tên hoặc mã..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className={`${inputClass} cursor-pointer`}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="Chờ xử lý">Chờ xử lý</option>
              <option value="Đang thực hiện">Đang thực hiện</option>
              <option value="Đã từ chối">Đã từ chối</option>
              <option value="Đã hoàn thành">Đã hoàn thành</option>
            </select>

            <select
              className={`${inputClass} cursor-pointer`}
              value={filterTime}
              onChange={(e) => setFilterTime(e.target.value)}
            >
              <option value="">Tất cả thời gian</option>
              <option value="OVERDUE">Đã quá hạn</option>
              <option value="TODAY">Hạn hôm nay</option>
              <option value="NEXT_7_DAYS">Hạn trong 7 ngày tới</option>
            </select>

            <select
              className={`${inputClass} cursor-pointer`}
              value={filterService}
              onChange={(e) => setFilterService(e.target.value)}
            >
              <option value="">Tất cả loại dịch vụ</option>
              {Array.from(new Set(tasks.map((task) => task.type))).map(
                (type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ),
              )}
            </select>

            <select
              className={`${inputClass} cursor-pointer`}
              value={filterWorker}
              onChange={(e) => setFilterWorker(e.target.value)}
            >
              <option value="">Tất cả người phụ trách</option>
              {Array.from(
                new Set(
                  tasks
                    .filter((task) => task.workerId)
                    .map((task) => task.workerId),
                ),
              ).map((workerId) => {
                const worker = workers.find((item) => item.id === workerId);
                const task = tasks.find((item) => item.workerId === workerId);

                return (
                  <option key={workerId} value={workerId}>
                    {worker?.name || task?.worker}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              Tìm thấy {filteredTasks.length} công việc
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterStatus('');
                setFilterTime('');
                setFilterService('');
                setFilterWorker('');
                setCurrentPage(1);
              }}
              className="cursor-pointer text-sm font-medium text-slate-500 transition hover:text-red-600"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>

        {/* Danh sách */}
        <div className="mt-5 space-y-3">
          {loadingTasks ? (
            <p className="py-5 text-center text-sm text-slate-500">
              Đang tải danh sách công việc...
            </p>
          ) : taskError ? (
            <p className="py-5 text-center text-sm text-red-500">
              {taskError}
            </p>
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              message={
                search.trim()
                  ? 'Không có công việc nào được tìm thấy'
                  : 'Chưa có công việc nào'
              }
            />
          ) : (
            paginatedTasks.map((task) => {
              const canEdit =
                task.status === 'Chờ xử lý' ||
                task.status === 'Đã từ chối';

              const canTransfer = task.status === 'Đang thực hiện';

              const statusClass =
                task.status === 'Chờ xử lý'
                  ? 'bg-amber-100 text-amber-700'
                  : task.status === 'Đang thực hiện'
                    ? 'bg-blue-100 text-blue-700'
                    : task.status === 'Đã từ chối'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-emerald-100 text-emerald-700';

              return (
                <div
                  key={task.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        {task.code}
                      </p>

                      <h4 className="mt-1 font-semibold text-slate-900">
                        {task.title}
                      </h4>

                      <p className="mt-1 text-sm text-slate-500">
                        {task.type} · {task.worker}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Hạn hoàn thành:{' '}
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString('vi-VN')
                          : 'Chưa có'}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}
                    >
                      {task.status}
                    </span>
                  </div>

                  {/* Lý do từ chối */}
                  {task.status === 'Đã từ chối' && (
                    <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
                      <p className="text-xs font-semibold text-red-700">
                        Lý do người lao động từ chối
                      </p>

                      {task.feedbacks.length > 0 ? (
                        task.feedbacks.map((feedback) => (
                          <div key={feedback.id} className="mt-2">
                            <p className="text-sm font-medium text-red-700">
                              {feedback.reason}
                            </p>

                            {feedback.content && (
                              <p className="mt-1 text-sm text-red-600">
                                {feedback.content}
                              </p>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="mt-1 text-sm text-red-600">
                          Người lao động chưa cung cấp lý do từ chối.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Thao tác */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {canEdit && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditTask(task)}
                          className={`${secondaryButtonClass} cursor-pointer`}
                        >
                          {task.status === 'Đã từ chối'
                            ? 'Sửa / Giao lại'
                            : 'Sửa'}
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="cursor-pointer rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                          Xóa
                        </button>
                      </>
                    )}

                    {canTransfer && (
                      <button
                        type="button"
                        onClick={() => openEditTask(task)}
                        className={`${secondaryButtonClass} cursor-pointer`}
                      >
                        Điều chuyển người phụ trách
                      </button>
                    )}

                    {task.status === 'Đã hoàn thành' && (
                      <span className="text-xs font-medium text-emerald-700">
                        Công việc đã hoàn thành · Chỉ xem
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Phân trang */}
        {filteredTasks.length > 0 && totalPages > 1 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <p className="text-sm text-slate-500">
              Hiển thị{' '}
              <span className="font-medium text-slate-700">
                {(currentPage - 1) * pageSize + 1}
              </span>
              {' - '}
              <span className="font-medium text-slate-700">
                {Math.min(currentPage * pageSize, filteredTasks.length)}
              </span>
              {' / '}
              <span className="font-medium text-slate-700">
                {filteredTasks.length}
              </span>
              {' công việc'}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Trước
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`cursor-pointer rounded-lg px-3 py-2 text-sm font-medium ${currentPage === page
                      ? 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
                      : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={exportTasks}
          className={`${secondaryButtonClass} mt-5 cursor-pointer`}
        >
          Xuất CSV
        </button>
      </div>

      {/* Form tạo / sửa công việc */}
      {showTaskForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <form
            onSubmit={saveTask}
            className="my-8 w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingTask !== null
                    ? 'Chỉnh sửa công việc'
                    : 'Tạo công việc'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Nhập đầy đủ thông tin để quản lý và phân công công việc.
                </p>
              </div>

              <button
                type="button"
                onClick={closeTaskForm}
                className="ml-3 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-xl font-medium text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                aria-label="Đóng form"
              >
                &times;
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Mã công việc */}
              <div>
                <label className="block text-sm font-medium">
                  Mã công việc
                </label>
                <input
                  className={`${inputClass} mt-1.5 bg-slate-100`}
                  value={
                    editingTask !== null
                      ? taskCode
                      : 'Tự động tạo khi lưu'
                  }
                  readOnly
                />
              </div>

              {/* Tên công việc */}
              <div>
                <label className="block text-sm font-medium">
                  Tên công việc <span className="text-red-500">*</span>
                </label>
                <input
                  className={`${inputClass} mt-1.5`}
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Nhập tên công việc"
                />
              </div>

              {/* Mô tả */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium">
                  Mô tả công việc
                </label>
                <textarea
                  className={`${inputClass} mt-1.5 min-h-24 resize-y`}
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Nhập mô tả chi tiết công việc"
                />
              </div>

              {/* Loại dịch vụ */}
              <div>
                <label className="block text-sm font-medium">
                  Loại dịch vụ <span className="text-red-500">*</span>
                </label>
                <select
                  className={`${inputClass} mt-1.5 cursor-pointer`}
                  value={taskType}
                  onChange={(e) => setTaskType(e.target.value)}
                  required
                >
                  <option value="">Chọn loại dịch vụ</option>
                  {serviceTypes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Người phụ trách */}
              <div>
                <label className="block text-sm font-medium">
                  Người phụ trách <span className="text-red-500">*</span>
                </label>
                <select
                  className={`${inputClass} mt-1.5 cursor-pointer`}
                  required
                  value={taskWorker}
                  onChange={(e) => setTaskWorker(e.target.value)}
                >
                  <option value="">Chọn người phụ trách</option>
                  {workers
                    .filter((worker) => worker.status === 'ACTIVE')
                    .map((worker) => (
                      <option key={worker.id} value={worker.id}>
                        {worker.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Chuyên môn của người phụ trách */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium">
                  Chuyên môn của người phụ trách
                </label>

                <div className="mt-1.5 min-h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  {(() => {
                    const selectedWorker = workers.find(
                      (worker) => worker.id === taskWorker,
                    );

                    if (!selectedWorker) {
                      return (
                        <span className="text-sm text-slate-400">
                          Chuyên môn sẽ hiển thị khi chọn người phụ trách
                        </span>
                      );
                    }

                    return selectedWorker.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedWorker.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-sm text-slate-500">
                        Chưa xác định
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Khu vực */}
              <div>
                <label className="block text-sm font-medium">
                  Khu vực làm việc
                </label>
                <input
                  list="work-locations"
                  className={`${inputClass} mt-1.5`}
                  value={taskLocation}
                  onChange={(e) => setTaskLocation(e.target.value)}
                  placeholder="Chọn hoặc nhập khu vực"
                />
                <datalist id="work-locations">
                  <option value="Bình Tân" />
                  <option value="Tân Bình" />
                  <option value="Tân Phú" />
                  <option value="Bình Chánh" />
                  <option value="Gò Vấp" />
                  <option value="Thủ Đức" />
                  <option value="Quận 12" />
                </datalist>
              </div>

              {/* Ưu tiên */}
              <div>
                <label className="block text-sm font-medium">
                  Độ ưu tiên <span className="text-red-500">*</span>
                </label>
                <select
                  className={`${inputClass} mt-1.5 cursor-pointer`}
                  required
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                >
                  <option value="LOW">Thấp</option>
                  <option value="NORMAL">Bình thường</option>
                  <option value="HIGH">Cao</option>
                  <option value="URGENT">Khẩn cấp</option>
                </select>
              </div>

              {/* Ngày bắt đầu */}
              <div>
                <label className="block text-sm font-medium">
                  Ngày bắt đầu
                </label>
                <input
                  className={`${inputClass} mt-1.5 cursor-pointer`}
                  type="date"
                  value={taskStartDate}
                  onChange={(e) => setTaskStartDate(e.target.value)}
                />
              </div>

              {/* Hạn hoàn thành */}
              <div>
                <label className="block text-sm font-medium">
                  Hạn hoàn thành <span className="text-red-500">*</span>
                </label>
                <input
                  className={`${inputClass} mt-1.5 cursor-pointer`}
                  type="date"
                  required
                  min={taskStartDate || undefined}
                  value={taskDue}
                  onChange={(e) => setTaskDue(e.target.value)}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={closeTaskForm}
                className={`${secondaryButtonClass} cursor-pointer`}
              >
                Hủy
              </button>

              <button
                type="submit"
                className={`${buttonClass} cursor-pointer`}
              >
                Lưu công việc
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}