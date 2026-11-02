'use client';

import { useState, useEffect, useCallback } from 'react';
import type { FormEvent, ReactNode } from 'react';

type Status =
  | 'Chờ xử lý'
  | 'Đang thực hiện'
  | 'Đã từ chối'
  | 'Đã hoàn thành';

// === Task ===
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

  rejectionReason: string,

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
  rejectionReason: string;
  feedbacks: {
    id: string;
    reason: string;
    content?: string | null;
    status: string;
    createdAt?: string;
  }[];
};

// === Worker ===
type ApiWorker = {
  id: string;
  code: string;
  userId: string | null;
  fullName: string;
  phone: string;
  area: string | null;
  status: 'ACTIVE' | 'SUSPENDED';
  deletedAt: string | null;
  skills: {
    id: number;
    code: string;
    name: string;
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

// === Skill
type Skill = {
  id: number;
  code: string;
  name: string;
};

// === Props
type Props = {
  email: string;
  roleLabel: string;
  logoutButton: ReactNode;
};

// === Transaction
type Transaction = {
  id: number;
  type: 'Thu' | 'Chi';
  amount: number;
  note: string;
};

// === ServiceType
type ServiceType = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  active: boolean;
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
    </div>
  );
}

export default function DashboardWorkspace({
  email,
  roleLabel,
  logoutButton,
}: Props) {
  const [section, setSection] = useState('Tổng quan');

  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loadingWorkers, setLoadingWorkers] = useState(false);
  const [workerError, setWorkerError] = useState('');
  const [workerSkills, setWorkerSkills] = useState<string[]>([]);

  const [skills, setSkills] = useState<Skill[]>([]);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState('');

  const [activities, setActivities] = useState<string[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTime, setFilterTime] = useState('');
  const [filterService, setFilterService] = useState('');
  const [filterWorker, setFilterWorker] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Form công việc
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [taskType, setTaskType] = useState('');
  const [taskWorker, setTaskWorker] = useState('');
  const [taskSkill, setTaskSkill] = useState('');
  const [taskDue, setTaskDue] = useState('');
  const [taskCode, setTaskCode] = useState('');
  const [taskLocation, setTaskLocation] = useState('');
  const [taskStartDate, setTaskStartDate] = useState('');
  const [taskPriority, setTaskPriority] = useState('NORMAL');

  // Form người lao động
  const [showWorkerForm, setShowWorkerForm] = useState(false);
  const [workerCode, setWorkerCode] = useState('');
  const [workerName, setWorkerName] = useState('');
  const [workerArea, setWorkerArea] = useState('');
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
  const [editingWorker, setEditingWorker] = useState<string | null>(null);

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

  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Ho_Chi_Minh',
      }).format(new Date()),
    );
  }, []);

  // Tải danh sách công việc từ API khi component được mount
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

        console.log('TASK API DATA:', data);

        if (!response.ok) {
          throw new Error(data.message || 'Không thể tải danh sách công việc');
        }

        const apiTasks: ApiTask[] = Array.isArray(data) ? data : [];

        setTasks(
          apiTasks.map((item) => {
            const assignment = item.assignments?.find(
              (assignment) =>
                assignment.endedAt == null && assignment.worker,
            );

            return {
              id: Number(item.id),
              code: item.code || '',
              title: item.title,
              description: item.description || '',
              type: item.serviceType?.name || 'Chưa phân loại',
              serviceTypeId: item.serviceType?.id ?? item.serviceTypeId ?? null,
              worker: assignment?.worker.fullName || 'Chưa phân công',
              workerId: assignment?.worker.id || '',
              skillId: item.skill?.id && item.skill.id > 0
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
              rejectionReason: item.feedbacks?.[0]?.reason || '',
              feedbacks: item.feedbacks || [],
            };
          }),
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

  // Hàm lấy danh sách người lao động
  const fetchWorkers = useCallback(async () => {
    try {
      setLoadingWorkers(true);
      setWorkerError('');

      const response = await fetch('/api/workers', {
        method: 'GET',
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Không thể tải danh sách người lao động',
        );
      }

      const apiWorkers: ApiWorker[] = Array.isArray(data) ? data : [];

      setWorkers(
        apiWorkers.map((item) => ({
          id: item.id,
          code: item.code,
          name: item.fullName,
          phone: item.phone,
          area: item.area || 'Chưa xác định',
          status: item.status,
          skills: item.skills?.map((skill) => skill.name) || [],
          skillIds: item.skills?.map((skill) => String(skill.id)) || [],
        })),
      );
    } catch (error) {
      setWorkerError(
        error instanceof Error
          ? error.message
          : 'Đã xảy ra lỗi khi tải danh sách người lao động',
      );
    } finally {
      setLoadingWorkers(false);
    }
  }, []);

  // Tải danh sách người lao động từ API khi component được mount
  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  async function fetchSkills() {
    try {
      const response = await fetch('/api/skills');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Không thể tải danh sách chuyên môn');
      }

      setSkills(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Lỗi lấy danh sách chuyên môn:', error);
    }
  }

  // Tải danh sách chuyên môn từ API khi component được mount
  useEffect(() => {
    fetchSkills();
  }, []);

  function changeSection(value: string) {
    setSection(value);
    setSearch('');
  }

  // Hàm lưu công việc
  async function saveTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!taskTitle.trim() || !taskWorker || !taskDue) {
      alert('Vui lòng nhập đầy đủ thông tin');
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

      const res = await fetch(url, {
        method: editingTask !== null ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.message || 'Không thể lưu công việc',
        );
      }

      // Tải lại danh sách từ database
      const tasksRes = await fetch('/api/tasks', {
        cache: 'no-store',
      });

      if (!tasksRes.ok) {
        throw new Error('Lưu thành công nhưng không tải được danh sách');
      }

      const tasksData: ApiTask[] = await tasksRes.json();

      setTasks(
        tasksData.map((item) => {
          const assignment = item.assignments?.find(
            (assignment) =>
              assignment.endedAt == null && assignment.worker,
          );

          return {
            id: Number(item.id),
            code: item.code || '',
            title: item.title,
            description: item.description || '',
            type: item.serviceType?.name || 'Chưa phân loại',
            serviceTypeId: item.serviceType?.id ?? item.serviceTypeId ?? null,
            worker: assignment?.worker.fullName || 'Chưa phân công',
            workerId: assignment?.worker.id || '',
            skillId: item.skill?.id && item.skill.id > 0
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
            rejectionReason: item.feedbacks?.[0]?.reason || '',
            feedbacks: item.feedbacks || [],
          };
        }),
      );

      alert('Lưu công việc thành công');
      closeTaskForm();
    } catch (error) {
      console.error('Lỗi lưu công việc:', error);

      alert(
        error instanceof Error
          ? error.message
          : 'Có lỗi xảy ra khi lưu công việc',
      );
    }
  }

  // Hàm xóa công việc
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

      // Chỉ cập nhật giao diện sau khi API xóa thành công
      setTasks((old) => old.filter((task) => task.id !== id));

      alert(data.message || 'Xóa công việc thành công');
    } catch (error) {
      console.error('Lỗi xóa công việc:', error);

      alert(
        error instanceof Error
          ? error.message
          : 'Đã xảy ra lỗi khi xóa công việc',
      );
    }
  }

  // Hàm mở form sửa công việc
  function openEditTask(task: Task) {
    setEditingTask(task.id);
    setTaskCode(task.code || '');
    setTaskTitle(task.title);
    setTaskDescription(task.description);
    setTaskType(
      task.serviceTypeId ? String(task.serviceTypeId) : '',
    );
    setTaskWorker(task.workerId);
    setTaskSkill(task.skillId ? String(task.skillId) : '');
    setTaskDue(task.dueDate);
    setTaskLocation(task.location);
    setTaskStartDate(task.startDate);
    setTaskPriority(task.priority);
    setShowTaskForm(true);
  }

  // Hàm đóng form công việc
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

  // Hàm lưu người lao động
  async function saveWorker(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!workerCode.trim() || !workerName.trim() || !workerPhone.trim()) {
      return;
    }

    const isEditing = editingWorker !== null;

    const payload = {
      code: workerCode.trim(),
      fullName: workerName.trim(),
      phone: workerPhone.trim(),
      area: workerArea.trim() || null,
    };

    try {
      setWorkerError('');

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
              }
              : payload,
          ),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Không thể lưu thông tin người lao động',
        );
      }

      await fetchWorkers();

      closeWorkerForm();
    } catch (error) {
      setWorkerError(
        error instanceof Error
          ? error.message
          : 'Đã xảy ra lỗi khi lưu người lao động',
      );
    }
  }

  // Hàm xóa người lao động
  async function deleteWorker(id: string) {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa người lao động này không?',
    );

    if (!confirmed) return;

    try {
      setWorkerError('');

      const response = await fetch(`/api/workers/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || 'Không thể xóa người lao động',
        );
      }

      // Tải lại danh sách sau khi xóa thành công
      await fetchWorkers();
    } catch (error) {
      setWorkerError(
        error instanceof Error
          ? error.message
          : 'Đã xảy ra lỗi khi xóa người lao động',
      );
    }
  }

  // Hàm mở form sửa người lao động
  function openEditWorker(worker: Worker) {
    setEditingWorker(worker.id);
    setWorkerCode(worker.code);
    setWorkerName(worker.name);
    setWorkerArea(worker.area === 'Chưa xác định' ? '' : worker.area);
    setWorkerPhone(worker.phone);
    setWorkerSkills(worker.skillIds);

    setShowWorkerForm(true);
  }

  // Hàm đóng form người lao động
  function closeWorkerForm() {
    setShowWorkerForm(false);
    setEditingWorker(null);
    setWorkerCode('');
    setWorkerName('');
    setWorkerArea('');
    setWorkerPhone('');
  }

  // Hàm lưu hành động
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

  // Hàm xuất toàn bộ công việc ra CSV
  function exportTasks() {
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
      ...tasks.map((task) => {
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

        return [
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
        ];
      }),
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

  // Hàm lọc công việc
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

  // Phân trang
  const totalPages = Math.ceil(filteredTasks.length / pageSize);

  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  // Phân trang khi thay đổi bộ lọc
  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    filterStatus,
    filterTime,
    filterService,
    filterWorker,
  ]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const filteredWorkers = workers.filter((worker) =>
    `${worker.name} ${worker.area}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  // ====================================

  // Lấy danh sách loại dịch vụ 
  useEffect(() => {
    async function fetchServiceTypes() {
      try {
        const response = await fetch('/api/service-types', {
          method: 'GET',
          cache: 'no-store',
        });

        const data = await response.json();

        console.log('SERVICE TYPES API:', data);

        if (!response.ok) {
          throw new Error(data.message || 'Không thể lấy loại dịch vụ');
        }

        setServiceTypes(
          Array.isArray(data)
            ? data.filter((item: ServiceType) => item.active)
            : [],
        );
      } catch (error) {
        console.error('Lỗi lấy loại dịch vụ:', error);
      }
    }

    fetchServiceTypes();
  }, []);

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
              Xin chào, {email.split('@')[0]}!
            </h1>
          </div>

          <div className="lg:hidden">{logoutButton}</div>
        </header>

        <div className="space-y-6 p-4 sm:p-7">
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
                            {task.worker} · Hạn hoàn thành: {task.dueDate ? new Date(task.dueDate).toLocaleDateString('vi-VN') : 'Chưa có'}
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
                    Theo dõi và phân công công việc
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


              {/* Bộ lọc công việc */}
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">

                  {/* Tìm kiếm theo tên hoặc mã công việc */}
                  <input
                    className={inputClass}
                    placeholder="Tìm theo tên hoặc mã..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                  />

                  {/* Lọc trạng thái */}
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

                  {/* Lọc thời gian */}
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

                  {/* Lọc loại dịch vụ */}
                  <select
                    className={`${inputClass} cursor-pointer`}
                    value={filterService}
                    onChange={(e) => setFilterService(e.target.value)}
                  >
                    <option value="">Tất cả loại dịch vụ</option>
                    {Array.from(new Set(tasks.map((task) => task.type))).map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>

                  {/* Lọc người phụ trách */}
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

                      return (
                        <option key={workerId} value={workerId}>
                          {worker?.name || tasks.find((task) => task.workerId === workerId)?.worker}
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
                    className="text-sm font-medium text-slate-500 transition hover:text-red-600 cursor-pointer"
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              </div>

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
                                className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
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
                    {loadingWorkers ? (
                      <tr>
                        <td colSpan={8} className="py-5 text-center text-sm text-slate-500">
                          Đang tải danh sách người lao động...
                        </td>
                      </tr>
                    ) : workerError ? (
                      <tr>
                        <td colSpan={8} className="py-5 text-center text-sm text-red-500">
                          {workerError}
                        </td>
                      </tr>
                    ) : filteredWorkers.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-5 text-center text-slate-400">
                          Chưa có người lao động nào.
                        </td>
                      </tr>
                    ) : (
                      filteredWorkers.map((worker) => (
                        <tr key={worker.id} className="border-b border-slate-100">
                          <td className="p-3 font-medium">{worker.id}</td>
                          <td className="p-3">{worker.code}</td>
                          <td className="p-3">{worker.name}</td>
                          <td className="p-3">
                            {worker.skills.length > 0
                              ? worker.skills.join(', ')
                              : 'Chưa xác định'}
                          </td>
                          <td className="p-3">{worker.phone || '-'}</td>
                          <td className="p-3">{worker.area || '-'}</td>
                          <td className="p-3">
                            {worker.status === 'ACTIVE' ? 'Đang hoạt động' : 'Tạm ngưng'}
                          </td>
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
            className="my-8 w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingTask !== null ? 'Chỉnh sửa công việc' : 'Tạo công việc'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Nhập đầy đủ thông tin để quản lý và phân công công việc.
                </p>
              </div>

              <button
                type="button"
                onClick={closeTaskForm}
                className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xl font-medium text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer transition-colors"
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
                  value={editingTask !== null ? taskCode : 'Tự động tạo khi lưu'}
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

              {/* Mô tả công việc */}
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

              {/* Chuyên môn */}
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

              {/* Khu vực làm việc */}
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

              {/* Độ ưu tiên */}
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

            {/* Buttons */}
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

            <details className="relative mt-1.5">
              <summary className="flex h-10 w-full cursor-pointer items-center justify-between rounded-lg border border-slate-300 bg-white px-3 text-sm list-none">
                {workerSkills.length > 0
                  ? skills
                    .filter((skill) => workerSkills.includes(String(skill.id)))
                    .map((skill) => skill.name)
                    .join(', ')
                  : 'Chọn chuyên môn'}
              </summary>

              <div className="absolute z-20 mt-1 max-h-40 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
                {skills.map((skill) => (
                  <label
                    key={skill.id}
                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-2 hover:bg-slate-100"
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
                className={`${secondaryButtonClass} cursor-pointer`}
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
                className={`${secondaryButtonClass} cursor-pointer`}
              >
                Hủy
              </button>
              <button type="submit" className={`${buttonClass} cursor-pointer`}>
                Lưu hoạt động
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
