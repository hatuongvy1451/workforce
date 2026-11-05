'use client';

import { ReactNode, useCallback, useEffect, useState } from 'react';

import Toast from '@/components/toast';

type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE';

type Props = {
    email: string;
    logoutButton: ReactNode;
};

type SubscriptionItem = {
    id: string;
    companyId?: string;
    company?: {
        id: string;
        name?: string;
        code?: string;
    };
    plan?: {
        name?: string;
    };
    status?: string;
};

type PaymentTransactionItem = {
    id: string;
    invoiceId: string;
    amount: string;
    payerName?: string | null;
    payerReference?: string | null;
    paymentMethod?: 'CASH' | 'BANK_TRANSFER' | 'OTHER' | null;
    transactionCode?: string | null;
    note?: string | null;
    paidAt: string;
};

type SubscriptionInvoiceItem = {
    id: string;
    companyId: string;
    subscriptionId: string;
    amountDue: string;
    amountPaid: string;
    status: InvoiceStatus;
    dueDate: string;
    billingPeriodStart?: string;
    billingPeriodEnd?: string;
    createdAt: string;

    company?: {
        id: string;
        name?: string;
        code?: string;
        taxCode?: string;
    };

    subscription?: {
        id: string;
        plan?: {
            name?: string;
        };
    };
};

type InvoiceResponse = {
    data: SubscriptionInvoiceItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

const NAVY = '#172b4d';

const SUBSCRIPTIONS_API = '/api/subscriptions';

const money = (value: string | number) =>
    new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

const statusLabel: Record<InvoiceStatus, string> = {
    UNPAID: 'Chưa thanh toán',
    PARTIAL: 'Thanh toán một phần',
    PAID: 'Đã thanh toán',
    OVERDUE: 'Quá hạn',
};

const statusClass: Record<InvoiceStatus, string> = {
    UNPAID: 'bg-amber-100 text-amber-700',
    PARTIAL: 'bg-blue-100 text-blue-700',
    PAID: 'bg-emerald-100 text-emerald-700',
    OVERDUE: 'bg-red-100 text-red-700',
};

const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#172b4d] focus:ring-1 focus:ring-[#172b4d]';

export default function SubscriptionInvoice(
    { email, logoutButton }: Props
) {
    const [invoices, setInvoices] = useState<SubscriptionInvoiceItem[]>([]);
    const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);

    const [toast, setToast] = useState<{
        message: string;
        type: 'success' | 'error';
    } | null>(null);

    const showToast = (
        message: string,
        type: 'success' | 'error' = 'error',
    ) => {
        setToast({ message, type });
    };

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingSubscriptions, setLoadingSubscriptions] = useState(false);
    const [error, setError] = useState('');

    // Search / filters
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');

    const [amountDueMin, setAmountDueMin] = useState('');
    const [amountDueMax, setAmountDueMax] = useState('');
    const [amountPaidMin, setAmountPaidMin] = useState('');
    const [amountPaidMax, setAmountPaidMax] = useState('');

    const [dueDateFrom, setDueDateFrom] = useState('');
    const [dueDateTo, setDueDateTo] = useState('');

    const [periodStartFrom, setPeriodStartFrom] = useState('');
    const [periodStartTo, setPeriodStartTo] = useState('');

    const [createdFrom, setCreatedFrom] = useState('');
    const [createdTo, setCreatedTo] = useState('');

    // Pagination
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    // Modal
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [editingInvoice, setEditingInvoice] =
        useState<SubscriptionInvoiceItem | null>(null);

    const [creating, setCreating] = useState(false);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        subscriptionId: '',
        billingPeriodStart: '',
        billingPeriodEnd: '',
        amountDue: '',
        dueDate: '',
    });

    // Payment modal
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] =
        useState<SubscriptionInvoiceItem | null>(null);
    const [paying, setPaying] = useState(false);

    const [paymentForm, setPaymentForm] = useState({
        amount: '',
        payerName: '',
        payerReference: '',
        paymentMethod: 'CASH' as
            | 'CASH'
            | 'BANK_TRANSFER'
            | 'OTHER',
        transactionCode: '',
        note: '',
        paidAt: '',
        recipientEmail: '',
    });

    // Payment history modal
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [paymentHistory, setPaymentHistory] =
        useState<PaymentTransactionItem[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [historyInvoice, setHistoryInvoice] =
        useState<SubscriptionInvoiceItem | null>(null);

    const [confirmingBankTransfer, setConfirmingBankTransfer] = useState(false);

    // =========================
    // FETCH SUBSCRIPTIONS
    // =========================
    const fetchSubscriptions = useCallback(async () => {
        try {
            setLoadingSubscriptions(true);

            const response = await fetch(SUBSCRIPTIONS_API, {
                cache: 'no-store',
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    result.message || `Không thể tải đăng ký (${response.status})`,
                );
            }

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result.data)
                    ? result.data
                    : Array.isArray(result.items)
                        ? result.items
                        : [];

            setSubscriptions(list);
        } catch (err) {
            console.error('Fetch subscriptions error:', err);
            setSubscriptions([]);

            showToast(
                err instanceof Error
                    ? err.message
                    : 'Không thể tải danh sách đăng ký dịch vụ',
                'error',
            );
        } finally {
            setLoadingSubscriptions(false);
        }
    }, []);

    // =========================
    // OPEN CREATE MODAL
    // =========================
    // const openCreateModal = async () => {
    //     setEditingInvoice(null);

    //     setFormData({
    //         subscriptionId: '',
    //         billingPeriodStart: '',
    //         billingPeriodEnd: '',
    //         amountDue: '',
    //         dueDate: '',
    //     });

    //     setIsInvoiceModalOpen(true);

    //     await fetchSubscriptions();
    // };

    // // =========================
    // // OPEN EDIT MODAL
    // // =========================
    // const openEditModal = (invoice: SubscriptionInvoiceItem) => {
    //     setEditingInvoice(invoice);

    //     setFormData({
    //         subscriptionId: invoice.subscriptionId,
    //         billingPeriodStart: invoice.billingPeriodStart?.slice(0, 10) ?? '',
    //         billingPeriodEnd: invoice.billingPeriodEnd?.slice(0, 10) ?? '',
    //         amountDue: invoice.amountDue,
    //         dueDate: invoice.dueDate?.slice(0, 10) ?? '',
    //     });

    //     setIsInvoiceModalOpen(true);
    // };

    // =========================
    // FETCH INVOICES
    // =========================
    const fetchInvoices = useCallback(async (targetPage = 1) => {
        try {
            if (invoices.length === 0) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError('');

            const params = new URLSearchParams({
                page: String(targetPage),
                limit: String(limit),
            });

            const filters: Record<string, string> = {
                search,
                status,
                amountDueMin,
                amountDueMax,
                amountPaidMin,
                amountPaidMax,
                dueDateFrom,
                dueDateTo,
                periodStartFrom,
                periodStartTo,
                createdFrom,
                createdTo,
            };

            Object.entries(filters).forEach(([key, value]) => {
                if (value?.trim()) {
                    params.set(key, value.trim());
                }
            });

            const response = await fetch(
                `/api/subscription-invoices?${params.toString()}`,
                { cache: 'no-store' },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Không thể tải danh sách hóa đơn',
                );
            }

            const invoiceList = Array.isArray(result.items)
                ? result.items
                : [];

            setInvoices(invoiceList);
            setTotal(Number(result.total ?? invoiceList.length));
            setTotalPages(Number(result.totalPages ?? 1));

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Đã xảy ra lỗi khi tải hóa đơn',
            );

            setInvoices([]);
            setTotal(0);
            setTotalPages(0);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [
        limit,
        search,
        status,
        amountDueMin,
        amountDueMax,
        amountPaidMin,
        amountPaidMax,
        dueDateFrom,
        dueDateTo,
        periodStartFrom,
        periodStartTo,
        createdFrom,
        createdTo,
    ]);

    useEffect(() => {
        fetchInvoices(page);
    }, [fetchInvoices, page]);

    // =========================
    // RESET FILTERS
    // =========================
    const resetFilters = () => {
        setSearch('');
        setStatus('');

        setAmountDueMin('');
        setAmountDueMax('');
        setAmountPaidMin('');
        setAmountPaidMax('');

        setDueDateFrom('');
        setDueDateTo('');

        setPeriodStartFrom('');
        setPeriodStartTo('');

        setCreatedFrom('');
        setCreatedTo('');

        setPage(1);
    };

    // =========================
    // CREATE / UPDATE INVOICE
    // =========================
    const handleSubmitInvoice = async (
        event: React.FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (
            !formData.subscriptionId ||
            !formData.billingPeriodStart ||
            !formData.billingPeriodEnd ||
            formData.amountDue === '' ||
            !formData.dueDate
        ) {
            showToast('Vui lòng nhập đầy đủ thông tin hóa đơn.', 'error');
            return;
        }

        if (formData.billingPeriodStart > formData.billingPeriodEnd) {
            showToast(
                'Ngày bắt đầu kỳ hóa đơn không được sau ngày kết thúc.',
                'error',
            );
            return;
        }

        const amountDue = Number(formData.amountDue);

        if (
            !Number.isSafeInteger(amountDue) ||
            amountDue < 0
        ) {
            showToast(
                'Tổng tiền phải là số nguyên không âm hợp lệ.',
                'error',
            );
            return;
        }

        const payload = {
            subscriptionId: formData.subscriptionId,
            billingPeriodStart: formData.billingPeriodStart,
            billingPeriodEnd: formData.billingPeriodEnd,
            amountDue: String(amountDue),
            dueDate: formData.dueDate,
        };

        try {
            setCreating(true);

            const response = await fetch('/api/subscription-invoices', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                const message = Array.isArray(result.message)
                    ? result.message.join(', ')
                    : result.message;

                throw new Error(message || 'Không thể tạo hóa đơn');
            }

            showToast('Tạo hóa đơn thành công.', 'success');

            setIsInvoiceModalOpen(false);

            setFormData({
                subscriptionId: '',
                billingPeriodStart: '',
                billingPeriodEnd: '',
                amountDue: '',
                dueDate: '',
            });

            setPage(1);
            await fetchInvoices(1);
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : 'Có lỗi khi tạo hóa đơn',
                'error',
            );
        } finally {
            setCreating(false);
        }
    };

    // =========================
    // DELETE INVOICE
    // =========================
    const handleDelete = async (invoice: SubscriptionInvoiceItem) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa hóa đơn INV-${invoice.id} không?`,
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `/api/subscription-invoices/${encodeURIComponent(invoice.id)}`,
                { method: 'DELETE' },
            );

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.message || 'Không thể xóa hóa đơn');
            }

            await fetchInvoices();
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : 'Có lỗi khi xóa hóa đơn',
                'error'
            );
        }
    };

    // Xuất excel
    const handleExportExcel = () => {
        const params = new URLSearchParams();

        const filters = {
            search,
            status,
            amountDueMin,
            amountDueMax,
            amountPaidMin,
            amountPaidMax,
            dueDateFrom,
            dueDateTo,
            periodStartFrom,
            periodStartTo,
            createdFrom,
            createdTo,
        };

        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && String(value).trim()) {
                params.set(key, String(value));
            }
        });

        const queryString = params.toString();

        window.location.href =
            `/api/subscription-invoices/export/excel${queryString ? `?${queryString}` : ''
            }`;
    };

    // =========================
    // OPEN PAYMENT MODAL
    // =========================
    const openPaymentModal = (invoice: SubscriptionInvoiceItem) => {
        const remaining =
            BigInt(invoice.amountDue || '0') -
            BigInt(invoice.amountPaid || '0');

        if (remaining <= 0) {
            showToast('Hóa đơn này đã thanh toán đủ.', 'error');
            return;
        }

        setSelectedInvoice(invoice);

        setPaymentForm({
            amount: remaining.toString(),
            payerName: '',
            payerReference: '',
            paymentMethod: 'CASH',
            transactionCode: '',
            note: '',
            paidAt: '',
            recipientEmail: '',
        });

        setConfirmingBankTransfer(false);
        setIsPaymentModalOpen(true);
    };

    // =========================
    // RECORD PAYMENT
    // =========================
    const handleSubmitPayment = async (
        event: React.FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (!selectedInvoice) return;

        const amountText = paymentForm.amount.trim();

        if (!/^[1-9]\d{0,17}$/.test(amountText)) {
            showToast('Số tiền thanh toán không hợp lệ.', 'error');
            return;
        }

        const amount = BigInt(amountText);
        const amountDue = BigInt(selectedInvoice.amountDue || '0');
        const amountPaid = BigInt(selectedInvoice.amountPaid || '0');
        const remaining = amountDue - amountPaid;

        if (amount > remaining) {
            showToast(
                `Số tiền không được vượt quá ${money(remaining.toString())}.`,
                'error',
            );
            return;
        }

        try {
            setPaying(true);

            // TRƯỜNG HỢP 1: CHUYỂN KHOẢN
            // Chỉ tạo yêu cầu QR và gửi email, KHÔNG ghi nhận tiền.
            if (paymentForm.paymentMethod === 'BANK_TRANSFER') {
                if (confirmingBankTransfer) {
                    // Kế toán xác nhận đã kiểm tra và nhận được tiền
                    const payload = {
                        amount: amountText,
                        payerName: paymentForm.payerName.trim() || undefined,
                        payerReference: paymentForm.payerReference.trim() || undefined,
                        paymentMethod: 'BANK_TRANSFER',
                        transactionCode: paymentForm.transactionCode.trim() || undefined,
                        note: paymentForm.note.trim() || 'Xác nhận chuyển khoản giả lập',
                        paidAt: paymentForm.paidAt
                            ? new Date(paymentForm.paidAt).toISOString()
                            : undefined,
                    };

                    const response = await fetch(
                        `/api/subscription-invoices/${encodeURIComponent(selectedInvoice.id)}/payments`,
                        {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(payload),
                        },
                    );

                    const result = await response.json().catch(() => ({}));

                    if (!response.ok) {
                        const message = Array.isArray(result.message)
                            ? result.message.join(', ')
                            : result.message;

                        throw new Error(message || 'Không thể xác nhận chuyển khoản');
                    }

                    showToast('Xác nhận chuyển khoản thành công.', 'success');
                } else {
                    // Tạo QR và gửi email, chưa ghi nhận thanh toán
                    const recipientEmail = paymentForm.recipientEmail.trim();

                    if (!recipientEmail) {
                        showToast('Vui lòng nhập email nhận mã QR.', 'error');
                        return;
                    }

                    const response = await fetch(
                        `/api/subscription-invoices/${encodeURIComponent(selectedInvoice.id)}/payment-qr`,
                        {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                amount: amountText,
                                recipientEmail,
                            }),
                        },
                    );

                    const result = await response.json().catch(() => ({}));

                    if (!response.ok) {
                        const message = Array.isArray(result.message)
                            ? result.message.join(', ')
                            : result.message;

                        throw new Error(message || 'Không thể tạo và gửi mã QR');
                    }

                    showToast('Đã tạo yêu cầu thanh toán và gửi mã QR qua email.', 'success');

                    setIsPaymentModalOpen(false);
                    setSelectedInvoice(null);
                    setConfirmingBankTransfer(false);
                    return;
                }
            } else {
                // TRƯỜNG HỢP 2: TIỀN MẶT / PHƯƠNG THỨC KHÁC
                const payload = {
                    amount: amountText,
                    payerName: paymentForm.payerName.trim() || undefined,
                    payerReference: paymentForm.payerReference.trim() || undefined,
                    paymentMethod: paymentForm.paymentMethod,
                    transactionCode: paymentForm.transactionCode.trim() || undefined,
                    note: paymentForm.note.trim() || undefined,
                    paidAt: paymentForm.paidAt
                        ? new Date(paymentForm.paidAt).toISOString()
                        : undefined,
                };

                const response = await fetch(
                    `/api/subscription-invoices/${encodeURIComponent(selectedInvoice.id)}/payments`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload),
                    },
                );

                const result = await response.json().catch(() => ({}));

                if (!response.ok) {
                    const message = Array.isArray(result.message)
                        ? result.message.join(', ')
                        : result.message;

                    throw new Error(message || 'Không thể ghi nhận thanh toán');
                }

                showToast('Ghi nhận thanh toán thành công.', 'success');
            }

            // Dùng chung cho xác nhận chuyển khoản và tiền mặt/khác
            setIsPaymentModalOpen(false);
            setSelectedInvoice(null);
            setConfirmingBankTransfer(false);
            await fetchInvoices(page);
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : 'Có lỗi khi xử lý thanh toán',
                'error',
            );
        } finally {
            setPaying(false);
        }
    };

    // =========================
    // VIEW PAYMENT HISTORY
    // =========================
    const handleViewPaymentHistory = async (
        invoice: SubscriptionInvoiceItem,
    ) => {
        try {
            setHistoryInvoice(invoice);
            setPaymentHistory([]);
            setIsHistoryModalOpen(true);
            setLoadingHistory(true);

            const response = await fetch(
                `/api/subscription-invoices/${encodeURIComponent(invoice.id)}/payments`,
                { cache: 'no-store' },
            );

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    result.message || 'Không thể tải lịch sử thanh toán',
                );
            }

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result.data)
                    ? result.data
                    : Array.isArray(result.items)
                        ? result.items
                        : [];

            setPaymentHistory(list);
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : 'Không thể tải lịch sử thanh toán',
                'error',
            );
        } finally {
            setLoadingHistory(false);
        }
    };

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
            {/* Search & filters */}
            <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="font-bold text-slate-900">
                            Quản lý hóa đơn dịch vụ
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Theo dõi công nợ, tình trạng thanh toán và lịch sử thu tiền của các doanh nghiệp
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                            Xóa bộ lọc
                        </button>

                        <button
                            type="button"
                            onClick={handleExportExcel}
                            className="cursor-pointer flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <path d="M14 2v6h6" />
                                <path d="m8 13 3 3-3 3" />
                                <path d="m16 13-3 3 3 3" />
                            </svg>
                            Xuất Excel
                        </button>
                    </div>
                </div>

                <div className="mb-4">
                    <input
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(1);
                        }}
                        placeholder="Tìm mã hóa đơn, doanh nghiệp, mã số thuế, gói dịch vụ..."
                        className={inputClass}
                    />
                </div>

                {/* Thanh toán */}
                <div className="mb-4 rounded-lg border border-slate-200 bg-white p-3">
                    <p className="mb-3 text-sm font-semibold text-slate-700">
                        Thanh toán
                    </p>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);
                                setPage(1);
                            }}
                            className={`${inputClass} cursor-pointer`}
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="UNPAID">Chưa thanh toán</option>
                            <option value="PARTIAL">Thanh toán một phần</option>
                            <option value="PAID">Đã thanh toán</option>
                            <option value="OVERDUE">Quá hạn</option>
                        </select>

                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number"
                                min="0"
                                value={amountDueMin}
                                onChange={(event) => {
                                    setAmountDueMin(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Tổng tiền từ"
                                className={inputClass}
                            />

                            <input
                                type="number"
                                min="0"
                                value={amountDueMax}
                                onChange={(event) => {
                                    setAmountDueMax(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Tổng tiền đến"
                                className={inputClass}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number"
                                min="0"
                                value={amountPaidMin}
                                onChange={(event) => {
                                    setAmountPaidMin(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Đã trả từ"
                                className={inputClass}
                            />

                            <input
                                type="number"
                                min="0"
                                value={amountPaidMax}
                                onChange={(event) => {
                                    setAmountPaidMax(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Đã trả đến"
                                className={inputClass}
                            />
                        </div>
                    </div>
                </div>

                {/* Thời gian */}
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="mb-3 text-sm font-semibold text-slate-700">
                        Thời gian
                    </p>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <label className="mb-2 block text-xs font-medium text-slate-500">
                                Hạn thanh toán
                            </label>

                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="date"
                                    value={dueDateFrom}
                                    onChange={(event) => {
                                        setDueDateFrom(event.target.value);
                                        setPage(1);
                                    }}
                                    className={inputClass}
                                    title="Từ ngày"
                                />

                                <input
                                    type="date"
                                    value={dueDateTo}
                                    onChange={(event) => {
                                        setDueDateTo(event.target.value);
                                        setPage(1);
                                    }}
                                    className={inputClass}
                                    title="Đến ngày"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-medium text-slate-500">
                                Kỳ hóa đơn
                            </label>

                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="date"
                                    value={periodStartFrom}
                                    onChange={(event) => {
                                        setPeriodStartFrom(event.target.value);
                                        setPage(1);
                                    }}
                                    className={inputClass}
                                    title="Từ ngày"
                                />

                                <input
                                    type="date"
                                    value={periodStartTo}
                                    onChange={(event) => {
                                        setPeriodStartTo(event.target.value);
                                        setPage(1);
                                    }}
                                    className={inputClass}
                                    title="Đến ngày"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-medium text-slate-500">
                                Ngày tạo hóa đơn
                            </label>

                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="date"
                                    value={createdFrom}
                                    onChange={(event) => {
                                        setCreatedFrom(event.target.value);
                                        setPage(1);
                                    }}
                                    className={inputClass}
                                    title="Từ ngày"
                                />

                                <input
                                    type="date"
                                    value={createdTo}
                                    onChange={(event) => {
                                        setCreatedTo(event.target.value);
                                        setPage(1);
                                    }}
                                    className={inputClass}
                                    title="Đến ngày"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Invoice table */}
            {loading && invoices.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                    Đang tải danh sách hóa đơn...
                </p>
            ) : error ? (
                <p className="py-6 text-center text-sm text-red-500">{error}</p>
            ) : invoices.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                    Không tìm thấy hóa đơn phù hợp.
                </p>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        {refreshing && (
                            <p className="mb-2 text-xs text-slate-400">
                                Đang cập nhật dữ liệu...
                            </p>
                        )}

                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs text-slate-500">
                                <tr>
                                    <th className="p-3">Mã HĐ</th>
                                    <th className="p-3">Doanh nghiệp</th>
                                    <th className="p-3">Gói dịch vụ</th>
                                    <th className="p-3">Tổng tiền</th>
                                    <th className="p-3">Đã thanh toán</th>
                                    <th className="p-3">Hạn thanh toán</th>
                                    <th className="p-3">Trạng thái</th>
                                    <th className="p-3 text-center">Thanh toán / Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {invoices.map((invoice) => (
                                    <tr
                                        key={invoice.id}
                                        className="border-b border-slate-100 hover:bg-slate-50"
                                    >
                                        <td className="p-3 font-medium text-slate-800">
                                            INV-{invoice.id}
                                        </td>

                                        <td className="p-3">
                                            {invoice.company?.name ||
                                                `Doanh nghiệp #${invoice.companyId}`}
                                        </td>

                                        <td className="p-3">
                                            {invoice.subscription?.plan?.name ||
                                                `Gói #${invoice.subscriptionId}`}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {money(invoice.amountDue)}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {money(invoice.amountPaid)}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {invoice.dueDate
                                                ? new Date(invoice.dueDate).toLocaleDateString(
                                                    'vi-VN',
                                                    { timeZone: 'UTC' },
                                                )
                                                : '—'}
                                        </td>

                                        <td className="p-3">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass[invoice.status] ||
                                                    'bg-slate-100 text-slate-600'
                                                    }`}
                                            >
                                                {statusLabel[invoice.status] ||
                                                    invoice.status}
                                            </span>
                                        </td>

                                        <td className="p-3">
                                            <div className="flex justify-center gap-2">
                                                {BigInt(invoice.amountDue || '0') >
                                                    BigInt(invoice.amountPaid || '0') && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openPaymentModal(invoice)}
                                                            className="cursor-pointer rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                                                        >
                                                            Thanh toán
                                                        </button>
                                                    )}

                                                <button
                                                    type="button"
                                                    onClick={() => handleViewPaymentHistory(invoice)}
                                                    className="cursor-pointer rounded-md border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
                                                >
                                                    Lịch sử
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
                            <p className="text-sm text-slate-500">
                                Tổng {total} hóa đơn · Trang {page}/{totalPages}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={page <= 1}
                                    onClick={() =>
                                        setPage((current) => Math.max(1, current - 1))
                                    }
                                    className="rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
                                    style={{ backgroundColor: NAVY }}
                                >
                                    Trước
                                </button>

                                <span className="text-sm text-slate-600">
                                    {page} / {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={page >= totalPages}
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(totalPages, current + 1),
                                        )
                                    }
                                    className="rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
                                    style={{ backgroundColor: NAVY }}
                                >
                                    Sau
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Create / edit modal */}
            {isInvoiceModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form
                        onSubmit={handleSubmitInvoice}
                        className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl"
                    >
                        <h3 className="mb-1 text-lg font-bold text-slate-900">
                            {editingInvoice
                                ? `Sửa hóa đơn INV-${editingInvoice.id}`
                                : 'Tạo hóa đơn đăng ký dịch vụ'}
                        </h3>

                        <p className="mb-5 text-sm text-slate-500">
                            {editingInvoice
                                ? 'Cập nhật thông tin hóa đơn.'
                                : 'Chọn đăng ký dịch vụ và nhập kỳ hóa đơn.'}
                        </p>

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Đăng ký dịch vụ
                        </label>

                        {editingInvoice ? (
                            <input
                                type="text"
                                value={`SUB-${formData.subscriptionId}`}
                                disabled
                                className={`${inputClass} mb-4 bg-slate-100`}
                            />
                        ) : (
                            <select
                                value={formData.subscriptionId}
                                onChange={(event) =>
                                    setFormData({
                                        ...formData,
                                        subscriptionId: event.target.value,
                                    })
                                }
                                required
                                disabled={loadingSubscriptions}
                                className={`${inputClass} mb-4 cursor-pointer`}
                            >
                                <option value="">
                                    {loadingSubscriptions
                                        ? 'Đang tải đăng ký...'
                                        : '-- Chọn đăng ký dịch vụ --'}
                                </option>

                                {subscriptions.map((subscription) => (
                                    <option
                                        key={subscription.id}
                                        value={subscription.id}
                                    >
                                        {`SUB-${subscription.id} ${subscription.company?.name
                                            ? `- ${subscription.company.name}`
                                            : subscription.companyId
                                                ? `- Công ty #${subscription.companyId}`
                                                : ''
                                            } ${subscription.plan?.name
                                                ? `- ${subscription.plan.name}`
                                                : ''
                                            }`}
                                    </option>
                                ))}
                            </select>
                        )}

                        {!editingInvoice && formData.subscriptionId && (() => {
                            const selected = subscriptions.find(
                                (item) => item.id === formData.subscriptionId,
                            );

                            return selected ? (
                                <div className="mb-4 rounded-lg bg-slate-50 p-3 text-sm">
                                    <p className="font-medium text-slate-700">
                                        Doanh nghiệp
                                    </p>
                                    <p className="mt-1 text-slate-600">
                                        {selected.company?.name ||
                                            `Công ty #${selected.companyId || selected.company?.id || '—'}`}
                                    </p>

                                    <p className="mt-1 text-slate-500">
                                        Gói dịch vụ: {selected.plan?.name || 'Chưa xác định'}
                                    </p>
                                </div>
                            ) : null;
                        })()}

                        {!editingInvoice &&
                            !loadingSubscriptions &&
                            subscriptions.length === 0 && (
                                <p className="mb-4 text-xs text-red-500">
                                    Không có đăng ký dịch vụ. Hãy kiểm tra API{' '}
                                    {SUBSCRIPTIONS_API}.
                                </p>
                            )}

                        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Bắt đầu kỳ hóa đơn
                                </label>

                                <input
                                    type="date"
                                    value={formData.billingPeriodStart}
                                    onChange={(event) =>
                                        setFormData({
                                            ...formData,
                                            billingPeriodStart: event.target.value,
                                        })
                                    }
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Kết thúc kỳ hóa đơn
                                </label>

                                <input
                                    type="date"
                                    value={formData.billingPeriodEnd}
                                    onChange={(event) =>
                                        setFormData({
                                            ...formData,
                                            billingPeriodEnd: event.target.value,
                                        })
                                    }
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Tổng tiền cần thanh toán (VND)
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={formData.amountDue}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    amountDue: event.target.value,
                                })
                            }
                            required
                            className={`${inputClass} mb-4`}
                        />

                        {editingInvoice && (
                            <>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Đã thanh toán
                                </label>

                                <input
                                    type="text"
                                    value={money(editingInvoice.amountPaid)}
                                    disabled
                                    className={`${inputClass} mb-4 bg-slate-100`}
                                />
                            </>
                        )}

                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Hạn thanh toán
                        </label>

                        <input
                            type="date"
                            value={formData.dueDate}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    dueDate: event.target.value,
                                })
                            }
                            required
                            className={`${inputClass} mb-5`}
                        />

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsPaymentModalOpen(false);
                                    setSelectedInvoice(null);
                                    setConfirmingBankTransfer(false);
                                }}
                                disabled={creating || saving}
                                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                            >
                                Hủy
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    creating ||
                                    saving ||
                                    (!editingInvoice && subscriptions.length === 0)
                                }
                                className="cursor-pointer rounded-md px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                                style={{ backgroundColor: NAVY }}
                            >
                                {creating || saving
                                    ? 'Đang lưu...'
                                    : editingInvoice
                                        ? 'Lưu thay đổi'
                                        : 'Tạo hóa đơn'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* PAYMENT MODAL */}
            {isPaymentModalOpen && selectedInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form
                        onSubmit={handleSubmitPayment}
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
                    >
                        <div className="mb-4 flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900">
                                    {confirmingBankTransfer
                                        ? 'Xác nhận nhận chuyển khoản'
                                        : 'Ghi nhận thanh toán'}
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    Hóa đơn INV-{selectedInvoice.id}
                                </p>
                            </div>

                            <button
                                type="button"
                                disabled={paying}
                                onClick={() => {
                                    setIsPaymentModalOpen(false);
                                    setSelectedInvoice(null);
                                    setConfirmingBankTransfer(false);
                                }}
                                className="rounded-full px-3 py-1 text-slate-500 hover:bg-red-50 hover:text-red-500 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mb-4 rounded-lg bg-slate-50 p-4">
                            <p className="font-semibold text-slate-800">
                                {selectedInvoice.company?.name ||
                                    `Doanh nghiệp #${selectedInvoice.companyId}`}
                            </p>

                            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <p className="text-slate-500">Tổng phải trả</p>
                                    <p className="font-semibold">
                                        {money(selectedInvoice.amountDue)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Đã thanh toán</p>
                                    <p className="font-semibold text-emerald-600">
                                        {money(selectedInvoice.amountPaid)}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-3 border-t border-slate-200 pt-3">
                                <p className="text-sm text-slate-500">Còn phải trả</p>
                                <p className="text-xl font-bold text-red-600">
                                    {money(
                                        (
                                            BigInt(selectedInvoice.amountDue) -
                                            BigInt(selectedInvoice.amountPaid)
                                        ).toString(),
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Số tiền thanh toán lần này (VNĐ) <span className="text-red-500">*</span>
                                </label>

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={paymentForm.amount}
                                    onChange={(event) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            amount: event.target.value.replace(/\D/g, ''),
                                        })
                                    }
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Hình thức thanh toán <span className="text-red-500">*</span>
                                </label>

                                <select
                                    value={paymentForm.paymentMethod}
                                    onChange={(event) => {
                                        setPaymentForm({
                                            ...paymentForm,
                                            paymentMethod: event.target.value as
                                                | 'CASH'
                                                | 'BANK_TRANSFER'
                                                | 'OTHER',
                                        });
                                        setConfirmingBankTransfer(false);
                                    }}
                                    className={`${inputClass} cursor-pointer`}
                                >
                                    <option value="CASH">Tiền mặt</option>
                                    <option value="BANK_TRANSFER">Chuyển khoản</option>
                                    <option value="OTHER">Khác</option>
                                </select>
                            </div>

                            {paymentForm.paymentMethod === 'BANK_TRANSFER' && (
                                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
                                    <input
                                        type="checkbox"
                                        checked={confirmingBankTransfer}
                                        onChange={(event) =>
                                            setConfirmingBankTransfer(event.target.checked)
                                        }
                                        className="h-4 w-4"
                                    />
                                    Tôi đã kiểm tra và xác nhận nhận được tiền
                                </label>
                            )}

                            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                                <p className="text-sm font-semibold text-blue-900">
                                    Người thanh toán
                                </p>
                                <p className="mt-1 text-xs text-blue-700">
                                    Có thể là người khác hoặc tổ chức khác thanh toán thay doanh nghiệp.
                                </p>
                            </div>

                            {paymentForm.paymentMethod === 'BANK_TRANSFER' ? (
                                confirmingBankTransfer ? (
                                    // TRƯỜNG HỢP 1: KẾ TOÁN XÁC NHẬN ĐÃ NHẬN TIỀN
                                    <div className="space-y-3">
                                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                                            <p className="text-sm font-semibold text-blue-900">
                                                Xác nhận đã nhận chuyển khoản
                                            </p>
                                            <p className="mt-1 text-xs text-blue-700">
                                                Chỉ xác nhận sau khi kế toán đã kiểm tra và nhận được tiền.
                                                Thao tác này sẽ cập nhật công nợ hóa đơn.
                                            </p>
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Số tiền xác nhận (VNĐ)
                                            </label>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                value={paymentForm.amount}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        amount: event.target.value.replace(/\D/g, ''),
                                                    })
                                                }
                                                placeholder="Nhập số tiền"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Tên người chuyển tiền
                                            </label>
                                            <input
                                                type="text"
                                                value={paymentForm.payerName}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        payerName: event.target.value,
                                                    })
                                                }
                                                placeholder="Tên người chuyển tiền"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Thông tin người chuyển tiền
                                            </label>
                                            <input
                                                type="text"
                                                value={paymentForm.payerReference}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        payerReference: event.target.value,
                                                    })
                                                }
                                                placeholder="Ngân hàng, số tài khoản..."
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Mã giao dịch ngân hàng
                                            </label>
                                            <input
                                                type="text"
                                                value={paymentForm.transactionCode}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        transactionCode: event.target.value,
                                                    })
                                                }
                                                placeholder="Ví dụ: FT123456"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Ngày thanh toán
                                            </label>
                                            <input
                                                type="datetime-local"
                                                value={paymentForm.paidAt}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        paidAt: event.target.value,
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Ghi chú
                                            </label>
                                            <textarea
                                                value={paymentForm.note}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        note: event.target.value,
                                                    })
                                                }
                                                placeholder="Ghi chú thanh toán"
                                                rows={2}
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    // TRƯỜNG HỢP 2: TẠO QR VÀ GỬI EMAIL
                                    <div className="space-y-3">
                                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                                            <p className="text-sm font-semibold text-blue-900">
                                                Tạo mã QR thanh toán
                                            </p>
                                            <p className="mt-1 text-xs text-blue-700">
                                                Hệ thống sẽ tạo mã QR theo số tiền bên dưới và gửi thông tin
                                                thanh toán đến email người nhận.
                                            </p>
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Số tiền cần thanh toán (VNĐ)
                                            </label>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                value={paymentForm.amount}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        amount: event.target.value.replace(/\D/g, ''),
                                                    })
                                                }
                                                placeholder="Nhập số tiền"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Email nhận mã QR
                                            </label>
                                            <input
                                                type="email"
                                                value={paymentForm.recipientEmail}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        recipientEmail: event.target.value,
                                                    })
                                                }
                                                placeholder="example@gmail.com"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                                Ghi chú
                                            </label>
                                            <textarea
                                                value={paymentForm.note}
                                                onChange={(event) =>
                                                    setPaymentForm({
                                                        ...paymentForm,
                                                        note: event.target.value,
                                                    })
                                                }
                                                placeholder="Ghi chú"
                                                rows={2}
                                                className={inputClass}
                                            />
                                        </div>

                                        <p className="text-xs text-red-600">
                                            Lưu ý: Tạo và gửi mã QR không đồng nghĩa với việc hóa đơn đã
                                            được thanh toán. Công nợ chỉ được cập nhật sau khi kế toán
                                            xác nhận đã nhận tiền.
                                        </p>
                                    </div>
                                )
                            ) : (
                                // TRƯỜNG HỢP 3: TIỀN MẶT / PHƯƠNG THỨC KHÁC
                                <div className="space-y-3">
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Tên người thanh toán
                                        </label>
                                        <input
                                            type="text"
                                            value={paymentForm.payerName}
                                            onChange={(event) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    payerName: event.target.value,
                                                })
                                            }
                                            placeholder="Tên người thanh toán"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Thông tin người thanh toán
                                        </label>
                                        <input
                                            type="text"
                                            value={paymentForm.payerReference}
                                            onChange={(event) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    payerReference: event.target.value,
                                                })
                                            }
                                            placeholder="Số điện thoại, thông tin liên hệ..."
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Mã giao dịch
                                        </label>
                                        <input
                                            type="text"
                                            value={paymentForm.transactionCode}
                                            onChange={(event) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    transactionCode: event.target.value,
                                                })
                                            }
                                            placeholder="Nhập mã giao dịch"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Ngày thanh toán
                                        </label>
                                        <input
                                            type="datetime-local"
                                            value={paymentForm.paidAt}
                                            onChange={(event) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    paidAt: event.target.value,
                                                })
                                            }
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Ghi chú
                                        </label>
                                        <textarea
                                            value={paymentForm.note}
                                            onChange={(event) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    note: event.target.value,
                                                })
                                            }
                                            placeholder="Ghi chú thanh toán"
                                            rows={2}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setIsPaymentModalOpen(false)}
                                disabled={paying}
                                className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                Hủy
                            </button>

                            <button
                                type="submit"
                                disabled={paying}
                                className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                            >
                                {paying
                                    ? 'Đang xử lý...'
                                    : confirmingBankTransfer
                                        ? 'Xác nhận đã nhận tiền'
                                        : paymentForm.paymentMethod === 'BANK_TRANSFER'
                                            ? 'Tạo QR và gửi email'
                                            : 'Xác nhận thanh toán'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* PAYMENT HISTORY MODAL */}
            {isHistoryModalOpen && historyInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
                        <div className="mb-4 flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">
                                    Lịch sử thanh toán
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    INV-{historyInvoice.id} ·{' '}
                                    {historyInvoice.company?.name ||
                                        `Doanh nghiệp #${historyInvoice.companyId}`}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsHistoryModalOpen(false)}
                                className="rounded-full px-3 py-1 text-slate-500 hover:bg-red-50 hover:text-red-500 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {loadingHistory ? (
                            <p className="py-8 text-center text-sm text-slate-500">
                                Đang tải lịch sử thanh toán...
                            </p>
                        ) : paymentHistory.length === 0 ? (
                            <p className="py-8 text-center text-sm text-slate-500">
                                Hóa đơn chưa có giao dịch thanh toán.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[650px] text-left text-sm">
                                    <thead className="bg-slate-50 text-xs text-slate-500">
                                        <tr>
                                            <th className="p-3">Ngày thanh toán</th>
                                            <th className="p-3">Người chuyển tiền</th>
                                            <th className="p-3">Hình thức</th>
                                            <th className="p-3">Mã giao dịch</th>
                                            <th className="p-3 text-right">Số tiền</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {paymentHistory.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="border-b border-slate-100"
                                            >
                                                <td className="p-3 whitespace-nowrap">
                                                    {item.paidAt
                                                        ? new Date(item.paidAt).toLocaleString(
                                                            'vi-VN',
                                                        )
                                                        : '—'}
                                                </td>

                                                <td className="p-3">
                                                    <p className="font-medium text-slate-800">
                                                        {item.payerName || 'Không có thông tin'}
                                                    </p>
                                                    {item.payerReference && (
                                                        <p className="mt-1 text-xs text-slate-500">
                                                            {item.payerReference}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="p-3">
                                                    {item.paymentMethod === 'BANK_TRANSFER'
                                                        ? 'Chuyển khoản'
                                                        : item.paymentMethod === 'CASH'
                                                            ? 'Tiền mặt'
                                                            : item.paymentMethod === 'OTHER'
                                                                ? 'Khác'
                                                                : '—'}
                                                </td>

                                                <td className="p-3">
                                                    {item.transactionCode || '—'}
                                                </td>

                                                <td className="p-3 text-right font-semibold text-emerald-600">
                                                    {money(item.amount)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Tổng phải trả</span>
                                <strong>{money(historyInvoice.amountDue)}</strong>
                            </div>

                            <div className="mt-2 flex justify-between">
                                <span className="text-slate-500">Đã thanh toán</span>
                                <strong className="text-emerald-600">
                                    {money(historyInvoice.amountPaid)}
                                </strong>
                            </div>

                            <div className="mt-2 flex justify-between">
                                <span className="text-slate-500">Còn nợ</span>
                                <strong className="text-red-600">
                                    {money(
                                        (
                                            BigInt(historyInvoice.amountDue) -
                                            BigInt(historyInvoice.amountPaid)
                                        ).toString(),
                                    )}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}