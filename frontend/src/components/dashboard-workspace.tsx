
'use client';

import { useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

type Status = 'Chờ xử lý' | 'Đang thực hiện' | 'Hoàn thành';
type Priority = 'Cao' | 'Trung bình' | 'Thấp';

type Task = {
  id: number;
  title: string;
  type: string;
  worker: string;
  dueDate: string;
  priority: Priority;
  status: Status;
  feedback: string;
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

const initialWorkers: Worker[] = [
  { id: 1, name: 'Nguyễn Văn An', skill: 'Điện', phone: '0900000001' },
  { id: 2, name: 'Trần Văn Bình', skill: 'Nước', phone: '0900000002' },
  { id: 3, name: 'Lê Minh Cường', skill: 'Điện', phone: '0900000003' },
  { id: 4, name: 'Phạm Quốc Dũng', skill: 'Điện lạnh', phone: '0900000004' },
  { id: 5, name: 'Hoàng Văn Hải', skill: 'Nước', phone: '0900000005' },
  { id: 6, name: 'Đỗ Minh Khang', skill: 'Sửa chữa', phone: '0900000006' },
  { id: 7, name: 'Võ Thành Long', skill: 'Điện', phone: '0900000007' },
  { id: 8, name: 'Bùi Quốc Nam', skill: 'Nước', phone: '0900000008' },
  { id: 9, name: 'Đặng Minh Phúc', skill: 'Điện lạnh', phone: '0900000009' },
  { id: 10, name: 'Ngô Anh Tuấn', skill: 'Sửa chữa', phone: '0900000010' },
];

const initialTasks: Task[] = [
  {
    id: 1,
    title: 'Kiểm tra hệ thống điện',
    type: 'Điện',
    worker: 'Nguyễn Văn An',
    dueDate: '2026-10-30',
    priority: 'Cao',
    status: 'Đang thực hiện',
    feedback: '',
  },
  {
    id: 2,
    title: 'Sửa đường ống nước',
    type: 'Nước',
    worker: 'Trần Văn Bình',
    dueDate: '2026-10-31',
    priority: 'Cao',
    status: 'Chờ xử lý',
    feedback: '',
  },
  {
    id: 3,
    title: 'Bảo trì máy lạnh',
    type: 'Điện lạnh',
    worker: 'Phạm Quốc Dũng',
    dueDate: '2026-11-02',
    priority: 'Trung bình',
    status: 'Chờ xử lý',
    feedback: 'Tôi chưa có chuyên môn phù hợp cho công việc này.',
  },
  {
    id: 4,
    title: 'Thay bóng đèn khu vực chung',
    type: 'Điện',
    worker: 'Lê Minh Cường',
    dueDate: '2026-10-29',
    priority: 'Thấp',
    status: 'Hoàn thành',
    feedback: '',
  },
];

const initialPayments = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  name: `Doanh nghiệp ${String(i + 1).padStart(3, '0')}`,
  amount: 2_000_000,
  status: i < 76 ? 'Đã thanh toán' : i < 86 ? 'Chưa thanh toán' : 'Sắp đến hạn',
  paidBy: i === 0 ? 'Người thanh toán thay' : '',
}));

const initialActivities = [
  'Đào tạo an toàn lao động',
  'Họp nhóm định kỳ',
  'Vệ sinh nơi làm việc',
  'Tập huấn phòng cháy chữa cháy',
  'Hoạt động thể thao',
  'Sinh hoạt văn hóa',
  'Chương trình thiện nguyện',
  'Tập huấn kỹ năng nghề',
  'Ngày hội gia đình',
  'Tổng kết cuối năm',
];

const money = (amount: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);

const badge = (value: string) => {
  if (value === 'Hoàn thành' || value === 'Đã thanh toán') {
    return 'bg-emerald-50 text-emerald-700';
  }
  if (value === 'Đang thực hiện' || value === 'Sắp đến hạn') {
    return 'bg-blue-50 text-blue-700';
  }
  if (
    value === 'Cao' ||
    value === 'Chưa thanh toán' ||
    value === 'Chờ xử lý' ||
    value === 'Cần xem xét'
  ) {
    return 'bg-amber-50 text-amber-700';
  }
  return 'bg-slate-100 text-slate-600';
};

export default function DashboardWorkspace({
  email,
  roleLabel,
  logoutButton,
}: Props) {
  const [section, setSection] = useState('Tổng quan');
  const [workers, setWorkers] = useState(initialWorkers);
  const [tasks, setTasks] = useState(initialTasks);
  const [payments, setPayments] = useState(initialPayments);
  const [activities, setActivities] = useState(initialActivities);
  const [search, setSearch] = useState('');
  const [taskFilter, setTaskFilter] = useState('Tất cả');
  const [paymentFilter, setPaymentFilter] = useState('Tất cả');

  const [taskModal, setTaskModal] = useState(false);
  const [workerModal, setWorkerModal] = useState(false);
  const [activityModal, setActivityModal] = useState(false);

  const [editingTask, setEditingTask] = useState<number | null>(null);
  const [editingWorker, setEditingWorker] = useState<number | null>(null);
  const [editingActivity, setEditingActivity] = useState<number | null>(null);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskType, setTaskType] = useState('Điện');
  const [taskWorker, setTaskWorker] = useState(initialWorkers[0].name);
  const [taskDue, setTaskDue] = useState('2026-11-05');
  const [taskPriority, setTaskPriority] = useState<Priority>('Trung bình');

  const [workerName, setWorkerName] = useState('');
  const [workerSkill, setWorkerSkill] = useState('Điện');
  const [workerPhone, setWorkerPhone] = useState('');

  const [activityName, setActivityName] = useState('');
  const [feedbackTask, setFeedbackTask] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [ownerReply, setOwnerReply] = useState('');
  const [replyTask, setReplyTask] = useState<number | null>(null);

  const [income, setIncome] = useState(50_000_000);
  const [expense, setExpense] = useState(18_000_000);
  const [transactionType, setTransactionType] = useState<'Thu' | 'Chi'>('Thu');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionNote, setTransactionNote] = useState('');
  const [transactions, setTransactions] = useState<
    { id: number; type: string; amount: number; note: string }[]
  >([]);

  const stats = useMemo(
    () => [
      {
        label: 'Người lao động',
        value: workers.length,
        note: 'Hồ sơ đang quản lý',
        icon: '♙',
        color: 'bg-violet-50 text-violet-700',
      },
      {
        label: 'Tổng công việc',
        value: tasks.length,
        note: 'Công việc trong hệ thống',
        icon: '▤',
        color: 'bg-blue-50 text-blue-700',
      },
      {
        label: 'Chờ xử lý',
        value: tasks.filter(
          (t) => t.status === 'Chờ xử lý' || !!t.feedback,
        ).length,
        note: 'Cần theo dõi',
        icon: '◷',
        color: 'bg-amber-50 text-amber-700',
      },
      {
        label: 'Doanh nghiệp',
        value: payments.length,
        note: 'Danh sách mẫu',
        icon: '▦',
        color: 'bg-emerald-50 text-emerald-700',
      },
    ],
    [workers, tasks, payments],
  );

  const filteredTasks = tasks.filter((task) => {
    const keyword = search.toLowerCase();
    const matchSearch =
      task.title.toLowerCase().includes(keyword) ||
      task.worker.toLowerCase().includes(keyword) ||
      task.type.toLowerCase().includes(keyword);

    const matchFilter =
      taskFilter === 'Tất cả' ||
      (taskFilter === 'Cần xem xét'
        ? !!task.feedback
        : task.status === taskFilter);

    return matchSearch && matchFilter;
  });

  const filteredPayments = payments.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      paymentFilter === 'Tất cả' || p.status === paymentFilter;
    return matchesSearch && matchesFilter;
  });

  const paidCount = payments.filter(
    (p) => p.status === 'Đã thanh toán',
  ).length;
  const outstanding = payments
    .filter((p) => p.status !== 'Đã thanh toán')
    .reduce((sum, p) => sum + p.amount, 0);

  function openNewTask() {
    setEditingTask(null);
    setTaskTitle('');
    setTaskType('Điện');
    setTaskWorker(workers[0]?.name ?? '');
    setTaskDue('2026-11-05');
    setTaskPriority('Trung bình');
    setTaskModal(true);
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
                priority: taskPriority,
              }
            : task,
        ),
      );
    } else {
      setTasks((old) => [
        {
          id: Math.max(0, ...old.map((t) => t.id)) + 1,
          title: taskTitle.trim(),
          type: taskType,
          worker: taskWorker,
          dueDate: taskDue,
          priority: taskPriority,
          status: 'Chờ xử lý',
          feedback: '',
        },
        ...old,
      ]);
    }

    setTaskModal(false);
  }

  function editTask(task: Task) {
    setEditingTask(task.id);
    setTaskTitle(task.title);
    setTaskType(task.type);
    setTaskWorker(task.worker);
    setTaskDue(task.dueDate);
    setTaskPriority(task.priority);
    setTaskModal(true);
  }

  function saveWorker(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!workerName.trim()) return;

    if (editingWorker !== null) {
      setWorkers((old) =>
        old.map((w) =>
          w.id === editingWorker
            ? { ...w, name: workerName, skill: workerSkill, phone: workerPhone }
            : w,
        ),
      );
    } else {
      setWorkers((old) => [
        ...old,
        {
          id: Math.max(0, ...old.map((w) => w.id)) + 1,
          name: workerName.trim(),
          skill: workerSkill,
          phone: workerPhone.trim(),
        },
      ]);
    }

    setWorkerModal(false);
    setWorkerName('');
    setWorkerPhone('');
    setEditingWorker(null);
  }

  function saveActivity(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activityName.trim()) return;

    if (editingActivity !== null) {
      setActivities((old) =>
        old.map((a, i) => (i === editingActivity ? activityName.trim() : a)),
      );
    } else {
      setActivities((old) => [...old, activityName.trim()]);
    }

    setActivityModal(false);
    setActivityName('');
    setEditingActivity(null);
  }

  function submitFeedback(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (feedbackTask === null || !feedbackText.trim()) return;

    setTasks((old) =>
      old.map((task) =>
        task.id === feedbackTask
          ? { ...task, feedback: feedbackText.trim() }
          : task,
      ),
    );

    setFeedbackTask(null);
    setFeedbackText('');
  }

  function submitReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (replyTask === null || !ownerReply.trim()) return;

    setTasks((old) =>
      old.map((task) =>
        task.id === replyTask
          ? {
              ...task,
              feedback: `${task.feedback}\nPhản hồi chủ doanh nghiệp: ${ownerReply.trim()}`,
            }
          : task,
      ),
    );

    setReplyTask(null);
    setOwnerReply('');
  }

  function recordTransaction(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const amount = Number(transactionAmount);
    if (!amount || amount <= 0 || !transactionNote.trim()) return;

    setTransactions((old) => [
      {
        id: Math.max(0, ...old.map((t) => t.id)) + 1,
        type: transactionType,
        amount,
        note: transactionNote.trim(),
      },
      ...old,
    ]);

    if (transactionType === 'Thu') {
      setIncome((old) => old + amount);
    } else {
      setExpense((old) => old + amount);
    }

    setTransactionAmount('');
    setTransactionNote('');
  }

  function exportPayments() {
    const rows = [
      ['Mã', 'Doanh nghiệp', 'Số tiền', 'Trạng thái', 'Người thanh toán thay'],
      ...payments.map((p) => [
        String(p.id),
        p.name,
        String(p.amount),
        p.status,
        p.paidBy,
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
    link.download = 'bao-cao-thanh-toan.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportTasks() {
    const rows = [
      ['Mã', 'Công việc', 'Loại', 'Người phụ trách', 'Hạn', 'Ưu tiên', 'Trạng thái', 'Phản hồi'],
      ...tasks.map((t) => [
        String(t.id),
        t.title,
        t.type,
        t.worker,
        t.dueDate,
        t.priority,
        t.status,
        t.feedback,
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
    link.download = 'bao-cao-cong-viec.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  const navItems = [
    ['Tổng quan', '▦'],
    ['Công việc', '✓'],
    ['Người lao động', '♙'],
    ['Doanh nghiệp & thanh toán', '▣'],
    ['Văn hóa & hoạt động', '☆'],
    ['Thu chi', '₫'],
    ['Dịch vụ công', '⌂'],
  ];

  const today = new Intl.DateTimeFormat('vi-VN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
  const labelClass = 'text-sm font-medium text-slate-700';
  const buttonClass =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
            W
          </div>
          <div>
            <p className="font-bold text-slate-900">WorkSpace</p>
            <p className="text-[10px] tracking-widest text-slate-400">
              QUẢN LÝ DOANH NGHIỆP
            </p>
          </div>
        </div>

        <div className="px-3 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Menu chính
          </p>
          <nav className="space-y-1">
            {navItems.map(([label, icon]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setSection(label);
                  setSearch('');
                }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                  section === label
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="w-5 text-center text-lg">{icon}</span>
                <span>{label}</span>
                {label === 'Công việc' && tasks.some((t) => t.feedback) && (
                  <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                    {tasks.filter((t) => t.feedback).length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
              {email.slice(0, 1).toUpperCase()}
            </div>
            <p className="mt-2 truncate text-sm font-semibold">{email}</p>
            <p className="text-xs text-slate-500">{roleLabel}</p>
            <div className="mt-3">{logoutButton}</div>
          </div>
        </div>
      </aside>

      <section className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-20 flex min-h-[76px] flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-7">
          <div>
            <p className="text-xs text-slate-500">{today}</p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {section}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:inline-flex">
              ● Hệ thống quản lý
            </span>
            <div className="lg:hidden">{logoutButton}</div>
          </div>
        </header>

        <div className="space-y-6 p-4 sm:p-7">
          <div className="rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-100 sm:p-8">
            <p className="text-sm text-indigo-100">Xin chào, {roleLabel}</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Quản lý công việc hiệu quả hơn
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">
              Theo dõi người lao động, phân công dịch vụ, quản lý thanh toán
              và kiểm soát thu chi tại một nơi.
            </p>
            <button
              type="button"
              onClick={openNewTask}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              <span className="text-lg">+</span> Tạo công việc mới
            </button>
          </div>

          {section === 'Tổng quan' && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-slate-500">{stat.label}</p>
                        <p className="mt-3 text-3xl font-bold text-slate-900">
                          {stat.value}
                        </p>
                      </div>
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${stat.color}`}
                      >
                        {stat.icon}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-400">{stat.note}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Công việc gần đây
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Theo dõi tiến độ và phản hồi của người lao động
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSection('Công việc')}
                      className="cursor-pointer text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Xem tất cả →
                    </button>
                  </div>
                  <div className="mt-5 space-y-3">
                    {tasks.slice(0, 4).map((task) => (
                      <div
                        key={task.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {task.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {task.worker} · {task.type}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge(
                            task.feedback ? 'Cần xem xét' : task.status,
                          )}`}
                        >
                          {task.feedback ? 'Cần xem xét' : task.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-bold text-slate-900">
                    Tổng quan tài chính
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Số liệu mẫu
                  </p>
                  <div className="mt-5 space-y-4">
                    <div className="rounded-xl bg-emerald-50 p-4">
                      <p className="text-sm text-emerald-700">Tổng thu</p>
                      <p className="mt-1 text-xl font-bold text-emerald-800">
                        {money(income)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-rose-50 p-4">
                      <p className="text-sm text-rose-700">Tổng chi</p>
                      <p className="mt-1 text-xl font-bold text-rose-800">
                        {money(expense)}
                      </p>
                    </div>
                    <div className="border-t border-slate-100 pt-4">
                      <p className="text-sm text-slate-500">Số dư hiện tại</p>
                      <p className="mt-1 text-2xl font-bold text-slate-900">
                        {money(income - expense)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSection('Thu chi')}
                      className="w-full cursor-pointer rounded-xl border border-slate-200 py-2.5 text-sm font-semibold hover:bg-slate-50"
                    >
                      Quản lý thu chi
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Thanh toán định kỳ
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Tình trạng thanh toán của {payments.length} doanh nghiệp
                      mẫu
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('Doanh nghiệp & thanh toán')}
                    className="cursor-pointer text-sm font-semibold text-indigo-600"
                  >
                    Quản lý thanh toán →
                  </button>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Đã thanh toán</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-700">
                      {paidCount}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      doanh nghiệp
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Chưa thanh toán</p>
                    <p className="mt-2 text-2xl font-bold text-amber-700">
                      {payments.filter((p) => p.status === 'Chưa thanh toán').length}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      cần đối soát
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Tổng tiền chưa thu</p>
                    <p className="mt-2 text-xl font-bold text-slate-900">
                      {money(outstanding)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      số liệu minh họa
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {section === 'Công việc' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Danh sách phân công
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Tạo, sửa, xóa công việc và xử lý phản hồi
                  </p>
                </div>
                <button type="button" className={buttonClass} onClick={openNewTask}>
                  + Tạo công việc
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <input
                  className={inputClass}
                  placeholder="Tìm theo tên việc, thợ, loại dịch vụ..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className={inputClass}
                  value={taskFilter}
                  onChange={(e) => setTaskFilter(e.target.value)}
                >
                  {['Tất cả', 'Chờ xử lý', 'Đang thực hiện', 'Hoàn thành', 'Cần xem xét'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="mt-5 space-y-4">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold text-slate-900">
                          {task.title}
                        </h4>
                        <p className="mt-1 text-sm text-slate-500">
                          {task.type} · {task.worker} · Hạn {task.dueDate}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${badge(task.priority)}`}>
                            Ưu tiên {task.priority}
                          </span>
                          <span className={`rounded-full px-2.5 py-1 text-xs ${badge(task.status)}`}>
                            {task.status}
                          </span>
                          {task.feedback && (
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700">
                              Có phản hồi
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => editTask(task)}
                          className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-50"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Bạn có chắc muốn xóa công việc này?')) {
                              setTasks((old) => old.filter((t) => t.id !== task.id));
                            }
                          }}
                          className="cursor-pointer rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>

                    {task.feedback && (
                      <div className="mt-4 whitespace-pre-line rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                        <strong>Phản hồi:</strong> {task.feedback}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <select
                        aria-label="Cập nhật trạng thái"
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                        value={task.status}
                        onChange={(e) =>
                          setTasks((old) =>
                            old.map((t) =>
                              t.id === task.id
                                ? { ...t, status: e.target.value as Status }
                                : t,
                            ),
                          )
                        }
                      >
                        {['Chờ xử lý', 'Đang thực hiện', 'Hoàn thành'].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          setFeedbackTask(task.id);
                          setFeedbackText('');
                        }}
                        className="cursor-pointer rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                      >
                        Thợ phản hồi
                      </button>
                      {task.feedback && (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTask(task.id);
                            setOwnerReply('');
                          }}
                          className="cursor-pointer rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          Chủ phản hồi
                        </button>
                      )}
                      {task.feedback && (
                        <button
                          type="button"
                          onClick={() => {
                            setTasks((old) =>
                              old.map((t) =>
                                t.id === task.id
                                  ? { ...t, feedback: '', status: 'Chờ xử lý' }
                                  : t,
                              ),
                            );
                          }}
                          className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-50"
                        >
                          Xử lý xong phản hồi
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {filteredTasks.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Không tìm thấy công việc phù hợp.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={exportTasks}
                className="mt-5 cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
              >
                Xuất danh sách công việc CSV
              </button>
            </div>
          )}

          {section === 'Người lao động' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Quản lý người lao động</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {workers.length} hồ sơ · Thêm, sửa và xóa hồ sơ mẫu
                  </p>
                </div>
                <button
                  type="button"
                  className={buttonClass}
                  onClick={() => {
                    setEditingWorker(null);
                    setWorkerName('');
                    setWorkerSkill('Điện');
                    setWorkerPhone('');
                    setWorkerModal(true);
                  }}
                >
                  + Thêm người lao động
                </button>
              </div>
              <input
                className={inputClass}
                placeholder="Tìm tên người lao động hoặc chuyên môn..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="p-3">Người lao động</th>
                      <th className="p-3">Chuyên môn</th>
                      <th className="p-3">Điện thoại</th>
                      <th className="p-3">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workers
                      .filter((w) =>
                        `${w.name} ${w.skill}`.toLowerCase().includes(search.toLowerCase()),
                      )
                      .map((worker) => (
                        <tr key={worker.id} className="border-b border-slate-100">
                          <td className="p-3 font-medium">{worker.name}</td>
                          <td className="p-3">
                            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs text-indigo-700">
                              {worker.skill}
                            </span>
                          </td>
                          <td className="p-3 text-slate-500">{worker.phone || '—'}</td>
                          <td className="p-3">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                className="cursor-pointer text-indigo-600 hover:underline"
                                onClick={() => {
                                  setEditingWorker(worker.id);
                                  setWorkerName(worker.name);
                                  setWorkerSkill(worker.skill);
                                  setWorkerPhone(worker.phone);
                                  setWorkerModal(true);
                                }}
                              >
                                Sửa
                              </button>
                              <button
                                type="button"
                                className="cursor-pointer text-rose-600 hover:underline"
                                onClick={() => {
                                  if (confirm('Xóa hồ sơ người lao động này?')) {
                                    setWorkers((old) => old.filter((w) => w.id !== worker.id));
                                  }
                                }}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'Doanh nghiệp & thanh toán' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Doanh nghiệp & thanh toán</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Theo dõi 100 doanh nghiệp mẫu và trạng thái thanh toán
                  </p>
                </div>
                <button type="button" onClick={exportPayments} className={buttonClass}>
                  Xuất báo cáo CSV
                </button>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="text-sm text-emerald-700">Đã thanh toán</p>
                  <p className="mt-2 text-2xl font-bold">{paidCount}</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="text-sm text-amber-700">Chưa thanh toán</p>
                  <p className="mt-2 text-2xl font-bold">
                    {payments.filter((p) => p.status === 'Chưa thanh toán').length}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-sm text-blue-700">Sắp đến hạn</p>
                  <p className="mt-2 text-2xl font-bold">
                    {payments.filter((p) => p.status === 'Sắp đến hạn').length}
                  </p>
                </div>
              </div>
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                Đây là dữ liệu minh họa. Nghiệp vụ thanh toán thay cần được xác nhận bằng giao dịch và kỳ thanh toán thực tế trước khi kết luận doanh nghiệp đã trả tiền.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  className={inputClass}
                  placeholder="Tìm doanh nghiệp..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className={inputClass}
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                >
                  {['Tất cả', 'Đã thanh toán', 'Chưa thanh toán', 'Sắp đến hạn'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="p-3">Doanh nghiệp</th>
                      <th className="p-3">Phí định kỳ</th>
                      <th className="p-3">Trạng thái</th>
                      <th className="p-3">Người trả thay</th>
                      <th className="p-3">Cập nhật mẫu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((p) => (
                      <tr key={p.id} className="border-b border-slate-100">
                        <td className="p-3 font-medium">{p.name}</td>
                        <td className="p-3">{money(p.amount)}</td>
                        <td className="p-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${badge(p.status)}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500">{p.paidBy || '—'}</td>
                        <td className="p-3">
                          <select
                            aria-label={`Trạng thái ${p.name}`}
                            className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                            value={p.status}
                            onChange={(e) =>
                              setPayments((old) =>
                                old.map((item) =>
                                  item.id === p.id
                                    ? {
                                        ...item,
                                        status: e.target.value,
                                        paidBy:
                                          e.target.value === 'Đã thanh toán'
                                            ? item.paidBy
                                            : '',
                                      }
                                    : item,
                                ),
                              )
                            }
                          >
                            {['Đã thanh toán', 'Chưa thanh toán', 'Sắp đến hạn'].map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'Văn hóa & hoạt động' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Văn hóa & hoạt động</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Danh sách 10 hoạt động mẫu; có thể thêm, sửa, xóa
                  </p>
                </div>
                <button
                  type="button"
                  className={buttonClass}
                  onClick={() => {
                    setEditingActivity(null);
                    setActivityName('');
                    setActivityModal(true);
                  }}
                >
                  + Thêm hoạt động
                </button>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {activities.map((activity, index) => (
                  <div key={`${activity}-${index}`} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl text-violet-700">
                      ☆
                    </div>
                    <p className="mt-3 font-semibold">{activity}</p>
                    <p className="mt-1 text-xs text-slate-500">Hoạt động #{index + 1}</p>
                    <div className="mt-4 flex gap-3 text-sm">
                      <button
                        type="button"
                        className="cursor-pointer text-indigo-600 hover:underline"
                        onClick={() => {
                          setEditingActivity(index);
                          setActivityName(activity);
                          setActivityModal(true);
                        }}
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        className="cursor-pointer text-rose-600 hover:underline"
                        onClick={() => {
                          if (confirm('Xóa hoạt động này?')) {
                            setActivities((old) => old.filter((_, i) => i !== index));
                          }
                        }}
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'Thu chi' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-sm text-slate-500">Tổng thu</p>
                  <p className="mt-2 text-2xl font-bold text-emerald-700">{money(income)}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-sm text-slate-500">Tổng chi</p>
                  <p className="mt-2 text-2xl font-bold text-rose-700">{money(expense)}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-sm text-slate-500">Số dư</p>
                  <p className="mt-2 text-2xl font-bold">{money(income - expense)}</p>
                </div>
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <form onSubmit={recordTransaction} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-bold">Ghi nhận giao dịch</h3>
                  <label className={`${labelClass} mt-4 block`}>Loại giao dịch</label>
                  <select
                    className={inputClass}
                    value={transactionType}
                    onChange={(e) => setTransactionType(e.target.value as 'Thu' | 'Chi')}
                  >
                    <option>Thu</option>
                    <option>Chi</option>
                  </select>
                  <label className={`${labelClass} mt-4 block`}>Số tiền (VND)</label>
                  <input
                    className={inputClass}
                    type="number"
                    min="1"
                    required
                    value={transactionAmount}
                    onChange={(e) => setTransactionAmount(e.target.value)}
                    placeholder="Ví dụ: 500000"
                  />
                  <label className={`${labelClass} mt-4 block`}>Nội dung</label>
                  <input
                    className={inputClass}
                    required
                    value={transactionNote}
                    onChange={(e) => setTransactionNote(e.target.value)}
                    placeholder="Ví dụ: Chi phí vật tư"
                  />
                  <button type="submit" className={`${buttonClass} mt-5 w-full`}>
                    Ghi nhận giao dịch
                  </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-bold">Giao dịch vừa ghi nhận</h3>
                  <div className="mt-4 space-y-3">
                    {transactions.length === 0 && (
                      <p className="py-6 text-sm text-slate-500">
                        Chưa có giao dịch mới trong phiên này.
                      </p>
                    )}
                    {transactions.map((t) => (
                      <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                        <div>
                          <p className="text-sm font-medium">{t.note}</p>
                          <p className="mt-1 text-xs text-slate-500">{t.type}</p>
                        </div>
                        <p className={`text-sm font-bold ${t.type === 'Thu' ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {t.type === 'Thu' ? '+' : '-'}{money(t.amount)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                Số dư hiện đang dựa trên số liệu minh họa và giao dịch trong phiên làm việc. Cần lưu vào cơ sở dữ liệu và đối soát với thanh toán thực tế trước khi sử dụng làm báo cáo tài chính.
              </p>
            </div>
          )}

          {section === 'Dịch vụ công' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold">Dịch vụ công</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Truy cập cổng dịch vụ công chính thức để tra cứu thủ tục hành chính.
                Các liên kết này mở trang bên ngoài; trạng thái hồ sơ chưa được tích hợp vào hệ thống.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    title: 'Cổng Dịch vụ công Quốc gia',
                    description: 'Tra cứu thủ tục và dịch vụ công trực tuyến.',
                    url: 'https://dichvucong.gov.vn/',
                  },
                  {
                    title: 'Cổng thông tin Chính phủ',
                    description: 'Tra cứu thông tin và văn bản chính thức.',
                    url: 'https://chinhphu.vn/',
                  },
                ].map((item) => (
                  <a
                    key={item.title}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-300 hover:bg-indigo-50/50"
                  >
                    <p className="font-semibold">{item.title} ↗</p>
                    <p className="mt-2 text-sm text-slate-500">{item.description}</p>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {taskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <form onSubmit={saveTask} className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {editingTask !== null ? 'Sửa công việc' : 'Tạo công việc mới'}
              </h3>
              <button type="button" onClick={() => setTaskModal(false)} className="cursor-pointer text-xl text-slate-400 hover:text-slate-800">×</button>
            </div>
            <label className={`${labelClass} mt-5 block`}>Tên công việc</label>
            <input className={inputClass} required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Ví dụ: Sửa hệ thống điện" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Loại dịch vụ</label>
                <select className={inputClass} value={taskType} onChange={(e) => setTaskType(e.target.value)}>
                  {['Điện', 'Nước', 'Điện lạnh', 'Sửa chữa', 'Khác'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Người phụ trách</label>
                <select className={inputClass} required value={taskWorker} onChange={(e) => setTaskWorker(e.target.value)}>
                  {workers.map((w) => <option key={w.id} value={w.name}>{w.name} — {w.skill}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Hạn hoàn thành</label>
                <input className={inputClass} type="date" required value={taskDue} onChange={(e) => setTaskDue(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Mức độ ưu tiên</label>
                <select className={inputClass} value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as Priority)}>
                  {['Cao', 'Trung bình', 'Thấp'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setTaskModal(false)} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm">Hủy</button>
              <button type="submit" className={buttonClass}>Lưu công việc</button>
            </div>
          </form>
        </div>
      )}

      {workerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form onSubmit={saveWorker} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">{editingWorker !== null ? 'Sửa hồ sơ' : 'Thêm người lao động'}</h3>
            <label className={`${labelClass} mt-5 block`}>Họ và tên</label>
            <input className={inputClass} required value={workerName} onChange={(e) => setWorkerName(e.target.value)} />
            <label className={`${labelClass} mt-4 block`}>Chuyên môn</label>
            <select className={inputClass} value={workerSkill} onChange={(e) => setWorkerSkill(e.target.value)}>
              {['Điện', 'Nước', 'Điện lạnh', 'Sửa chữa', 'Khác'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <label className={`${labelClass} mt-4 block`}>Số điện thoại</label>
            <input className={inputClass} value={workerPhone} onChange={(e) => setWorkerPhone(e.target.value)} />
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setWorkerModal(false)} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm">Hủy</button>
              <button type="submit" className={buttonClass}>Lưu hồ sơ</button>
            </div>
          </form>
        </div>
      )}

      {activityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form onSubmit={saveActivity} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">{editingActivity !== null ? 'Sửa hoạt động' : 'Thêm hoạt động'}</h3>
            <label className={`${labelClass} mt-5 block`}>Tên hoạt động</label>
            <input className={inputClass} required value={activityName} onChange={(e) => setActivityName(e.target.value)} placeholder="Nhập tên hoạt động" />
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setActivityModal(false)} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm">Hủy</button>
              <button type="submit" className={buttonClass}>Lưu hoạt động</button>
            </div>
          </form>
        </div>
      )}

      {feedbackTask !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form onSubmit={submitFeedback} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Phản hồi công việc</h3>
            <p className="mt-2 text-sm text-slate-500">Ví dụ: Công việc này không phù hợp với chuyên môn của tôi.</p>
            <textarea className={inputClass} rows={4} required value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} placeholder="Nhập phản hồi..." />
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setFeedbackTask(null)} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm">Hủy</button>
              <button type="submit" className={buttonClass}>Gửi phản hồi</button>
            </div>
          </form>
        </div>
      )}

      {replyTask !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form onSubmit={submitReply} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold">Phản hồi của chủ doanh nghiệp</h3>
            <textarea className={inputClass} rows={4} required value={ownerReply} onChange={(e) => setOwnerReply(e.target.value)} placeholder="Nhập phản hồi hoặc hướng xử lý..." />
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setReplyTask(null)} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm">Hủy</button>
              <button type="submit" className={buttonClass}>Gửi phản hồi</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
