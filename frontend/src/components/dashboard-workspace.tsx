
'use client';

import { useState, useEffect } from 'react';
import type { FormEvent, ReactNode } from 'react';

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
  skill?: {
    name: string;
  } | null;
};

type Status = 'Chờ xử lý' | 'Đang thực hiện' | 'Hoàn thành';

type Task = {
  id: number;
  title: string;
  type: string;
  worker: string;
  dueDate: string;
  status: Status;
};

type Worker = {
  id: number;
  name: string;
  skill: string;
  phone: string;
};

type Props = {
  email: string;
  roleLabel: string;
  logoutButton: ReactNode;
};

type Transaction = {
  id: number;
  type: 'Thu' | 'Chi';
  amount: number;
  note: string;
};

const money = (amount: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);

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
      <p className="mt-1 text-xs text-slate-400">
        Dữ liệu sẽ hiển thị tại đây khi được thêm vào hệ thống.
      </p>
    </div>
  );
}

export default function DashboardWorkspace({
  email,
  roleLabel,
  logoutButton,
}: Props) {
  const [section, setSection] = useState('Tổng quan');

  // Dữ liệu ban đầu để trống, chưa sử dụng dữ liệu mẫu.
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<string[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [search, setSearch] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Form công việc
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskType, setTaskType] = useState('Điện');
  const [taskWorker, setTaskWorker] = useState('');
  const [taskDue, setTaskDue] = useState('');

  // Form người lao động
  const [showWorkerForm, setShowWorkerForm] = useState(false);
  const [workerName, setWorkerName] = useState('');
  const [workerSkill, setWorkerSkill] = useState('Điện');
  const [workerPhone, setWorkerPhone] = useState('');

  // Form hoạt động
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [activityName, setActivityName] = useState('');

  // Form thu chi
  const [transactionType, setTransactionType] =
    useState<'Thu' | 'Chi'>('Thu');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionNote, setTransactionNote] = useState('');

  const [editingTask, setEditingTask] = useState<number | null>(null);
  const [editingWorker, setEditingWorker] = useState<number | null>(null);

  const income = transactions
    .filter((t) => t.type === 'Thu')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === 'Chi')
    .reduce((sum, t) => sum + t.amount, 0);

  const navItems = [
    'Tổng quan',
    'Công việc',
    'Người lao động',
    'Doanh nghiệp & thanh toán',
    'Văn hóa & hoạt động',
    'Thu chi',
    'Dịch vụ công',
  ];

  const today = new Intl.DateTimeFormat('vi-VN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());

  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState('');

  useEffect(() => {
    async function fetchTasks() {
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

        setTasks(
          apiTasks.map((item) => ({
            id: Number(item.id),
            title: item.title,
            type: item.skill?.name || 'Chưa phân loại',
            worker: 'Chưa phân công',
            dueDate: item.dueDate || '',
            status:
              item.status === 'COMPLETED'
                ? 'Hoàn thành'
                : item.status === 'IN_PROGRESS'
                  ? 'Đang thực hiện'
                  : 'Chờ xử lý',
          })),
        );
      } catch (error) {
        setTaskError(
          error instanceof Error
            ? error.message
            : 'Đã xảy ra lỗi khi tải công việc',
        );
      } finally {
        setLoadingTasks(false);
      }
    }

    fetchTasks();
  }, []);

  function changeSection(value: string) {
    setSection(value);
    setSearch('');
  }

  function saveTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!taskTitle.trim() || !taskWorker || !taskDue) return;

    if (editingTask !== null) {
      setTasks((old) =>
        old.map((task) =>
          task.id === editingTask
            ? {
              ...task,
              title: taskTitle.trim(),
              type: taskType,
              worker: taskWorker,
              dueDate: taskDue,
            }
            : task,
        ),
      );
    } else {
      setTasks((old) => [
        ...old,
        {
          id: Date.now(),
          title: taskTitle.trim(),
          type: taskType,
          worker: taskWorker,
          dueDate: taskDue,
          status: 'Chờ xử lý',
        },
      ]);
    }

    closeTaskForm();
  }

  function openEditTask(task: Task) {
    setEditingTask(task.id);
    setTaskTitle(task.title);
    setTaskType(task.type);
    setTaskWorker(task.worker);
    setTaskDue(task.dueDate);
    setShowTaskForm(true);
  }

  function closeTaskForm() {
    setShowTaskForm(false);
    setEditingTask(null);
    setTaskTitle('');
    setTaskType('Điện');
    setTaskWorker('');
    setTaskDue('');
  }

  function saveWorker(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!workerName.trim()) return;

    if (editingWorker !== null) {
      setWorkers((old) =>
        old.map((worker) =>
          worker.id === editingWorker
            ? {
              ...worker,
              name: workerName.trim(),
              skill: workerSkill,
              phone: workerPhone.trim(),
            }
            : worker,
        ),
      );
    } else {
      setWorkers((old) => [
        ...old,
        {
          id: Date.now(),
          name: workerName.trim(),
          skill: workerSkill,
          phone: workerPhone.trim(),
        },
      ]);
    }

    closeWorkerForm();
  }

  function openEditWorker(worker: Worker) {
    setEditingWorker(worker.id);
    setWorkerName(worker.name);
    setWorkerSkill(worker.skill);
    setWorkerPhone(worker.phone);
    setShowWorkerForm(true);
  }

  function closeWorkerForm() {
    setShowWorkerForm(false);
    setEditingWorker(null);
    setWorkerName('');
    setWorkerSkill('Điện');
    setWorkerPhone('');
  }

  function saveActivity(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!activityName.trim()) return;

    setActivities((old) => [...old, activityName.trim()]);
    setActivityName('');
    setShowActivityForm(false);
  }

  function saveTransaction(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const amount = Number(transactionAmount);

    if (!amount || amount <= 0 || !transactionNote.trim()) return;

    setTransactions((old) => [
      {
        id: Date.now(),
        type: transactionType,
        amount,
        note: transactionNote.trim(),
      },
      ...old,
    ]);

    setTransactionAmount('');
    setTransactionNote('');
  }

  function exportTasks() {
    const rows = [
      ['Mã', 'Công việc', 'Loại', 'Người phụ trách', 'Hạn', 'Trạng thái'],
      ...tasks.map((task) => [
        String(task.id),
        task.title,
        task.type,
        task.worker,
        task.dueDate,
        task.status,
      ]),
    ];

    const csv =
      '\uFEFF' +
      rows
        .map((row) =>
          row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','),
        )
        .join('\r\n');

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
    );

    const link = document.createElement('a');
    link.href = url;
    link.download = 'danh-sach-cong-viec.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  const filteredTasks = tasks.filter((task) =>
    `${task.title} ${task.type} ${task.worker}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const totalPages = Math.ceil(filteredTasks.length / pageSize);

  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const filteredWorkers = workers.filter((worker) =>
    `${worker.name} ${worker.skill}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <main className="min-h-screen bg-[#f5f6f8] text-slate-800">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#172b4d] text-lg font-bold text-white">
            W
          </div>

          <div>
            <p className="font-bold text-slate-900">WorkSpace</p>
            <p className="text-[10px] tracking-wider text-slate-400">
              QUẢN LÝ CÔNG VIỆC
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Menu chính
          </p>

          {navItems.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => changeSection(item)}
              className={`w-full rounded-lg px-3 py-3 text-left text-sm font-medium transition cursor-pointer ${section === item
                ? 'bg-slate-100 text-[#172b4d]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 font-semibold text-[#172b4d]">
              {email.slice(0, 1).toUpperCase()}
            </div>

            <p className="mt-2 truncate text-sm font-semibold text-slate-800">
              {email}
            </p>
            <p className="mt-1 text-xs text-slate-500">{roleLabel}</p>

            <div className="mt-3">{logoutButton}</div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <section className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-20 flex min-h-[76px] flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-7">
          <div>
            <p className="text-xs text-slate-500">{today}</p>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              {section}
            </h1>
          </div>

          <div className="lg:hidden">{logoutButton}</div>
        </header>

        <div className="space-y-6 p-4 sm:p-7">
          {/* Welcome */}
          <div className="rounded-xl bg-[#172b4d] p-6 text-white sm:p-8">
            <p className="text-sm text-slate-300">
              Xin chào, {roleLabel}
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Chào mừng đến với WorkSpace
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Quản lý công việc, người lao động, hoạt động và tài chính
              doanh nghiệp trên cùng một hệ thống.
            </p>
          </div>

          {/* Overview */}
          {section === 'Tổng quan' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Người lao động',
                    value: workers.length,
                  },
                  {
                    label: 'Tổng công việc',
                    value: tasks.length,
                  },
                  {
                    label: 'Chờ xử lý',
                    value: tasks.filter(
                      (task) => task.status === 'Chờ xử lý',
                    ).length,
                  },
                  {
                    label: 'Hoạt động',
                    value: activities.length,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold text-slate-900">
                      Công việc gần đây
                    </h3>

                    <button
                      type="button"
                      onClick={() => changeSection('Công việc')}
                      className="text-sm font-medium text-[#172b4d] hover:underline cursor-pointer"
                    >
                      Xem tất cả
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    {tasks.length === 0 ? (
                      <EmptyState message="Chưa có công việc nào" />
                    ) : (
                      tasks.slice(0, 5).map((task) => (
                        <div
                          key={task.id}
                          className="rounded-lg border border-slate-100 p-3"
                        >
                          <p className="text-sm font-semibold">
                            {task.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {task.worker} · Hạn {task.dueDate}
                          </p>
                          <p className="mt-2 text-xs text-slate-600">
                            {task.status}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="font-bold text-slate-900">
                    Tổng quan thu chi
                  </h3>

                  <div className="mt-5 space-y-4">
                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Tổng thu</p>
                      <p className="mt-2 text-xl font-bold text-emerald-700">
                        {money(income)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Tổng chi</p>
                      <p className="mt-2 text-xl font-bold text-rose-700">
                        {money(expense)}
                      </p>
                    </div>

                    <div className="border-t border-slate-100 pt-4">
                      <p className="text-sm text-slate-500">Số dư</p>
                      <p className="mt-2 text-2xl font-bold text-slate-900">
                        {money(income - expense)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Tasks */}
          {section === 'Công việc' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Quản lý công việc
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Theo dõi và phân công công việc.
                  </p>
                </div>

                <button
                  type="button"
                  className={`${buttonClass} cursor-pointer`}
                  onClick={() => {
                    if (workers.length === 0) {
                      alert('Vui lòng thêm người lao động trước.');
                      return;
                    }
                    closeTaskForm();
                    setShowTaskForm(true);
                  }}
                >
                  + Tạo công việc
                </button>
              </div>

              <input
                className={`${inputClass} mt-5`}
                placeholder="Tìm kiếm công việc..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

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
                  <EmptyState message="Chưa có công việc nào" />
                ) : (
                  paginatedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-lg border border-slate-200 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-slate-900">
                            {task.title}
                          </h4>
                          <p className="mt-1 text-sm text-slate-500">
                            {task.type} · {task.worker}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Hạn hoàn thành: {task.dueDate}
                          </p>
                        </div>

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                          {task.status}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openEditTask(task)}
                          className={`${secondaryButtonClass} cursor-pointer`}
                        >
                          Sửa
                        </button>

                        <select
                          aria-label="Trạng thái công việc"
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm cursor-pointer"
                          value={task.status}
                          onChange={(e) =>
                            setTasks((old) =>
                              old.map((item) =>
                                item.id === task.id
                                  ? {
                                    ...item,
                                    status: e.target.value as Status,
                                  }
                                  : item,
                              ),
                            )
                          }
                        >
                          <option>Chờ xử lý</option>
                          <option>Đang thực hiện</option>
                          <option>Hoàn thành</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Bạn có chắc muốn xóa công việc này?')) {
                              setTasks((old) =>
                                old.filter((item) => item.id !== task.id),
                              );
                            }
                          }}
                          className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {filteredTasks.length > 0 && (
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
          )}

          {/* Workers */}
          {section === 'Người lao động' && (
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
                  onClick={() => {
                    closeWorkerForm();
                    setShowWorkerForm(true);
                  }}
                >
                  + Thêm người lao động
                </button>
              </div>

              <input
                className={`${inputClass} mt-5`}
                placeholder="Tìm kiếm người lao động..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="p-3">Họ và tên</th>
                      <th className="p-3">Chuyên môn</th>
                      <th className="p-3">Số điện thoại</th>
                      <th className="p-3">Thao tác</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredWorkers.map((worker) => (
                      <tr key={worker.id} className="border-b border-slate-100">
                        <td className="p-3 font-medium">{worker.name}</td>
                        <td className="p-3">{worker.skill}</td>
                        <td className="p-3">{worker.phone || '—'}</td>
                        <td className="p-3">
                          <div className="flex gap-3">
                            <button
                              type="button"
                              onClick={() => openEditWorker(worker)}
                              className="text-[#172b4d] hover:underline cursor-pointer"
                            >
                              Sửa
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (confirm('Bạn có chắc muốn xóa hồ sơ này?')) {
                                  setWorkers((old) =>
                                    old.filter((item) => item.id !== worker.id),
                                  );
                                }
                              }}
                              className="text-red-600 hover:underline cursor-pointer"
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredWorkers.length === 0 && (
                  <div className="mt-4">
                    <EmptyState message="Chưa có người lao động" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Businesses and payments */}
          {section === 'Doanh nghiệp & thanh toán' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900">
                Doanh nghiệp & thanh toán
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Quản lý thông tin doanh nghiệp và tình trạng thanh toán.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {[
                  { label: 'Tổng doanh nghiệp', value: 0 },
                  { label: 'Đã thanh toán', value: 0 },
                  { label: 'Chưa thanh toán', value: 0 },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg bg-slate-50 p-4"
                  >
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <EmptyState message="Chưa có dữ liệu doanh nghiệp" />
              </div>
            </div>
          )}

          {/* Activities */}
          {section === 'Văn hóa & hoạt động' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Văn hóa & hoạt động
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Quản lý các hoạt động của doanh nghiệp.
                  </p>
                </div>

                <button
                  type="button"
                  className={`${buttonClass} cursor-pointer`}
                  onClick={() => setShowActivityForm(true)}
                >
                  + Thêm hoạt động
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {activities.length === 0 ? (
                  <EmptyState message="Chưa có hoạt động nào" />
                ) : (
                  activities.map((activity, index) => (
                    <div
                      key={`${activity}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                    >
                      <p className="text-sm font-medium">{activity}</p>
                      <button
                        type="button"
                        onClick={() =>
                          setActivities((old) =>
                            old.filter((_, i) => i !== index),
                          )
                        }
                        className="text-sm text-red-600 hover:underline cursor-pointer"
                      >
                        Xóa
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Income and expense */}
          {section === 'Thu chi' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: 'Tổng thu', value: income },
                  { label: 'Tổng chi', value: expense },
                  { label: 'Số dư', value: income - expense },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <p className="mt-3 text-xl font-bold text-slate-900">
                      {money(item.value)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <form
                  onSubmit={saveTransaction}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="font-bold text-slate-900">
                    Ghi nhận giao dịch
                  </h3>

                  <label className="mt-5 block text-sm font-medium">
                    Loại giao dịch
                  </label>
                  <select
                    className={`${inputClass} mt-1.5`}
                    value={transactionType}
                    onChange={(e) =>
                      setTransactionType(e.target.value as 'Thu' | 'Chi')
                    }
                  >
                    <option value="Thu">Thu</option>
                    <option value="Chi">Chi</option>
                  </select>

                  <label className="mt-4 block text-sm font-medium">
                    Số tiền (VND)
                  </label>
                  <input
                    className={`${inputClass} mt-1.5`}
                    type="number"
                    min="1"
                    required
                    value={transactionAmount}
                    onChange={(e) => setTransactionAmount(e.target.value)}
                    placeholder="Nhập số tiền"
                  />

                  <label className="mt-4 block text-sm font-medium">
                    Nội dung
                  </label>
                  <input
                    className={`${inputClass} mt-1.5`}
                    required
                    value={transactionNote}
                    onChange={(e) => setTransactionNote(e.target.value)}
                    placeholder="Nhập nội dung giao dịch"
                  />

                  <button type="submit" className={`${buttonClass} mt-5 w-full cursor-pointer`}>
                    Lưu giao dịch
                  </button>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="font-bold text-slate-900">
                    Lịch sử giao dịch
                  </h3>

                  <div className="mt-5 space-y-3">
                    {transactions.length === 0 ? (
                      <EmptyState message="Chưa có giao dịch nào" />
                    ) : (
                      transactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                        >
                          <div>
                            <p className="text-sm font-medium">
                              {transaction.note}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {transaction.type}
                            </p>
                          </div>

                          <p
                            className={`text-sm font-semibold ${transaction.type === 'Thu'
                              ? 'text-emerald-700'
                              : 'text-red-600'
                              }`}
                          >
                            {transaction.type === 'Thu' ? '+' : '-'}
                            {money(transaction.amount)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Public services */}
          {section === 'Dịch vụ công' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900">Dịch vụ công</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Truy cập các cổng thông tin chính thức để tra cứu thủ tục
                hành chính và dịch vụ công trực tuyến.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <a
                  href="https://dichvucong.gov.vn/"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-200 p-4 transition hover:border-slate-400 hover:bg-slate-50"
                >
                  <p className="font-semibold text-[#172b4d]">
                    Cổng Dịch vụ công Quốc gia ↗
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Tra cứu thủ tục và dịch vụ công trực tuyến.
                  </p>
                </a>

                <a
                  href="https://chinhphu.vn/"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-200 p-4 transition hover:border-slate-400 hover:bg-slate-50"
                >
                  <p className="font-semibold text-[#172b4d]">
                    Cổng thông tin Chính phủ ↗
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Tra cứu thông tin và văn bản chính thức.
                  </p>
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Task form */}
      {showTaskForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <form
            onSubmit={saveTask}
            className="my-8 w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">
              {editingTask !== null ? 'Chỉnh sửa công việc' : 'Tạo công việc'}
            </h3>

            <label className="mt-5 block text-sm font-medium">
              Tên công việc
            </label>
            <input
              className={`${inputClass} mt-1.5`}
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Nhập tên công việc"
            />

            <label className="mt-4 block text-sm font-medium">
              Loại dịch vụ
            </label>
            <select
              className={`${inputClass} mt-1.5`}
              value={taskType}
              onChange={(e) => setTaskType(e.target.value)}
            >
              <option>Điện</option>
              <option>Nước</option>
              <option>Điện lạnh</option>
              <option>Sửa chữa</option>
              <option>Khác</option>
            </select>

            <label className="mt-4 block text-sm font-medium">
              Người phụ trách
            </label>
            <select
              className={`${inputClass} mt-1.5`}
              required
              value={taskWorker}
              onChange={(e) => setTaskWorker(e.target.value)}
            >
              <option value="">Chọn người phụ trách</option>
              {workers.map((worker) => (
                <option key={worker.id} value={worker.name}>
                  {worker.name} - {worker.skill}
                </option>
              ))}
            </select>

            <label className="mt-4 block text-sm font-medium">
              Hạn hoàn thành
            </label>
            <input
              className={`${inputClass} mt-1.5`}
              type="date"
              required
              value={taskDue}
              onChange={(e) => setTaskDue(e.target.value)}
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeTaskForm}
                className={`${secondaryButtonClass} cursor-pointer`}
              >
                Hủy
              </button>
              <button type="submit" className={`${buttonClass} cursor-pointer`}>
                Lưu công việc
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Worker form */}
      {showWorkerForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={saveWorker}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">
              {editingWorker !== null
                ? 'Chỉnh sửa hồ sơ'
                : 'Thêm người lao động'}
            </h3>

            <label className="mt-5 block text-sm font-medium">
              Họ và tên
            </label>
            <input
              className={`${inputClass} mt-1.5`}
              required
              value={workerName}
              onChange={(e) => setWorkerName(e.target.value)}
              placeholder="Nhập họ và tên"
            />

            <label className="mt-4 block text-sm font-medium">
              Chuyên môn
            </label>
            <select
              className={`${inputClass} mt-1.5`}
              value={workerSkill}
              onChange={(e) => setWorkerSkill(e.target.value)}
            >
              <option>Điện</option>
              <option>Nước</option>
              <option>Điện lạnh</option>
              <option>Sửa chữa</option>
              <option>Khác</option>
            </select>

            <label className="mt-4 block text-sm font-medium">
              Số điện thoại
            </label>
            <input
              className={`${inputClass} mt-1.5`}
              value={workerPhone}
              onChange={(e) => setWorkerPhone(e.target.value)}
              placeholder="Nhập số điện thoại"
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeWorkerForm}
                className={secondaryButtonClass}
              >
                Hủy
              </button>
              <button type="submit" className={`${buttonClass} cursor-pointer`}>
                Lưu hồ sơ
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Activity form */}
      {showActivityForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={saveActivity}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">
              Thêm hoạt động
            </h3>

            <label className="mt-5 block text-sm font-medium">
              Tên hoạt động
            </label>
            <input
              className={`${inputClass} mt-1.5`}
              required
              value={activityName}
              onChange={(e) => setActivityName(e.target.value)}
              placeholder="Nhập tên hoạt động"
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowActivityForm(false);
                  setActivityName('');
                }}
                className={secondaryButtonClass}
              >
                Hủy
              </button>
              <button type="submit" className={buttonClass}>
                Lưu hoạt động
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
