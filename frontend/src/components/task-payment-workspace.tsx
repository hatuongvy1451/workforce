'use client';

import { ReactNode, useEffect, useState, type FormEvent } from 'react';
import Toast from '@/components/toast';

type Props = {
  email: string;
  logoutButton: ReactNode;
};

type Transaction = {
  id: string;
  type: 'Thu' | 'Chi';
  amount: number;
  note: string;
  paidAt?: string;
};

type TaskPaymentApi = {
  id: string | number;
  amount: string | number;
  note?: string | null;
  transactionCode?: string | null;
  paidAt?: string;
  task?: {
    name?: string;
    title?: string;
  };
};

type ExpenseApi = {
  id: string | number;
  amount: string | number;
  title?: string;
  note?: string | null;
  paidAt?: string;
};

type TaskApi = {
  id: string | number;
  code: string;
  title: string;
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

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
      <p className="text-sm font-medium text-slate-700">{message}</p>
    </div>
  );
}

export default function TaskPaymentWorkspace({
  email,
  logoutButton,
}: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const [transactionType, setTransactionType] =
    useState<'Thu' | 'Chi'>('Thu');

  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionNote, setTransactionNote] = useState('');

  const [taskId, setTaskId] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('OTHER');
  const [saving, setSaving] = useState(false);

  const [tasks, setTasks] = useState<TaskApi[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  async function loadTransactions() {
    try {
      setLoading(true);
      setError('');

      const [paymentRes, expenseRes] = await Promise.all([
        fetch('/api/task-payments', {
          method: 'GET',
          cache: 'no-store',
        }),
        fetch('/api/expense-transactions', {
          method: 'GET',
          cache: 'no-store',
        }),
      ]);

      const [paymentResult, expenseResult] = await Promise.all([
        paymentRes.json(),
        expenseRes.json(),
      ]);

      if (!paymentRes.ok || !paymentResult.ok) {
        throw new Error(
          paymentResult.data?.message || 'Không thể tải danh sách khoản thu',
        );
      }

      if (!expenseRes.ok || !expenseResult.ok) {
        throw new Error(
          expenseResult.data?.message || 'Không thể tải danh sách khoản chi',
        );
      }

      const payments: TaskPaymentApi[] = paymentResult.data;
      const expenses: ExpenseApi[] = expenseResult.data;

      if (!Array.isArray(payments) || !Array.isArray(expenses)) {
        throw new Error('Dữ liệu giao dịch trả về không hợp lệ');
      }

      const incomeTransactions: Transaction[] = payments.map((item) => ({
        id: String(item.id),
        type: 'Thu',
        amount: Number(item.amount),
        note:
          item.note ||
          item.transactionCode ||
          item.task?.name ||
          item.task?.title ||
          'Thu tiền công việc',
        paidAt: item.paidAt,
      }));

      const expenseTransactions: Transaction[] = expenses.map((item) => ({
        id: String(item.id),
        type: 'Chi',
        amount: Number(item.amount),
        note: item.title || item.note || 'Chi phí công việc',
        paidAt: item.paidAt,
      }));

      setTransactions(
        [...incomeTransactions, ...expenseTransactions].sort(
          (a, b) =>
            new Date(b.paidAt || 0).getTime() -
            new Date(a.paidAt || 0).getTime(),
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi khi tải dữ liệu',
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadTasks() {
    try {
      setLoadingTasks(true);

      const response = await fetch('/api/tasks', {
        method: 'GET',
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.message || 'Không thể tải danh sách công việc',
        );
      }

      // Route /api/tasks trả trực tiếp result.data
      const taskData = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

      setTasks(taskData);
    } catch (err) {
      setToast({
        message:
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách công việc',
        type: 'error',
      });
    } finally {
      setLoadingTasks(false);
    }
  }

  useEffect(() => {
    loadTransactions();
    loadTasks();
  }, []);

  const income = transactions
    .filter((transaction) => transaction.type === 'Thu')
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const expense = transactions
    .filter((transaction) => transaction.type === 'Chi')
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const balance = income - expense;

  async function saveTransaction(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const amount = Number(transactionAmount);

    if (!taskId) {
      setToast({
        message: 'Vui lòng chọn công việc',
        type: 'error',
      });
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setToast({
        message: 'Số tiền phải lớn hơn 0',
        type: 'error',
      });
      return;
    }

    if (!transactionNote.trim()) {
      setToast({
        message: 'Vui lòng nhập nội dung giao dịch',
        type: 'error',
      });
      return;
    }

    try {
      setSaving(true);

      let url = '';
      let body: Record<string, unknown>;

      if (transactionType === 'Thu') {
        url = '/api/task-payments';

        body = {
          taskId: Number(taskId),
          amount,
          note: transactionNote.trim(),
        };
      } else {
        url = '/api/expense-transactions';

        body = {
          taskId: Number(taskId),
          code: `EXP-${Date.now()}`,
          category: expenseCategory,
          title: transactionNote.trim(),
          amount,
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.data?.message ||
          result.message ||
          'Không thể lưu giao dịch',
        );
      }

      setToast({
        message: transactionType === 'Thu'
          ? 'Thêm khoản thu thành công'
          : 'Thêm khoản chi thành công',
        type: 'success',
      });

      setTransactionAmount('');
      setTransactionNote('');

      await loadTransactions();
    } catch (err) {
      setToast({
        message: err instanceof Error
          ? err.message
          : 'Có lỗi xảy ra khi lưu giao dịch',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Tổng thu', value: income },
          { label: 'Tổng chi', value: expense },
          { label: 'Số dư', value: balance },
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

      {/* Form and transaction history */}
      <div className="grid gap-5 xl:grid-cols-2">
        <form
          onSubmit={saveTransaction}
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <h3 className="font-bold text-slate-900">
            Ghi nhận giao dịch
          </h3>

          <label className="mt-5 block text-sm font-medium">
            Chọn công việc
          </label>

          <select
            className={`${inputClass} mt-1.5 cursor-pointer`}
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
            required
            disabled={loadingTasks || tasks.length === 0}
          >
            <option value="">
              {loadingTasks
                ? 'Đang tải danh sách công việc...'
                : tasks.length === 0
                  ? 'Không có công việc'
                  : '-- Chọn công việc --'}
            </option>

            {tasks.map((task) => (
              <option key={task.id} value={String(task.id)}>
                {task.code} - {task.title}
              </option>
            ))}
          </select>

          <label className="mt-5 block text-sm font-medium">
            Loại giao dịch
          </label>

          <select
            className={`${inputClass} mt-1.5 cursor-pointer`}
            value={transactionType}
            onChange={(e) =>
              setTransactionType(e.target.value as 'Thu' | 'Chi')
            }
          >
            <option value="Thu">Thu</option>
            <option value="Chi">Chi</option>
          </select>

          {transactionType === 'Chi' && (
            <>
              <label className="mt-4 block text-sm font-medium">
                Danh mục chi phí
              </label>

              <select
                className={`${inputClass} mt-1.5 cursor-pointer`}
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
              >
                <option value="MATERIAL">Vật tư</option>
                <option value="LABOR">Nhân công</option>
                <option value="TRANSPORT">Vận chuyển</option>
                <option value="EQUIPMENT">Thiết bị</option>
                <option value="OTHER">Khác</option>
              </select>
            </>
          )}

          <label className="mt-4 block text-sm font-medium">
            Số tiền (VNĐ)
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

          <button
            type="submit"
            disabled={saving}
            className={`${buttonClass} mt-5 w-full cursor-pointer`}
          >
            {saving ? 'Đang lưu...' : 'Lưu giao dịch'}
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900">
              Lịch sử giao dịch
            </h3>

            <button
              type="button"
              onClick={loadTransactions}
              className="text-sm font-medium text-[#172b4d] hover:underline cursor-pointer"
              disabled={loading}
            >
              Làm mới
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {loading ? (
              <EmptyState message="Đang tải giao dịch..." />
            ) : error ? (
              <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            ) : transactions.length === 0 ? (
              <EmptyState message="Chưa có giao dịch nào" />
            ) : (
              transactions.map((transaction) => (
                <div
                  key={`${transaction.type}-${transaction.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {transaction.note}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {transaction.type}
                      {transaction.paidAt &&
                        ` • ${new Date(transaction.paidAt).toLocaleDateString('vi-VN')}`}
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
  );
}