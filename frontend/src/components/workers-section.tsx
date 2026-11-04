'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Toast from '@/components/toast';

type Skill = {
  id: number;
  code: string;
  name: string;
};

type ApiWorker = {
  id: string;
  code: string;
  userId?: string | null;
  fullName: string;
  phone: string;
  area?: string | null;
  status: 'ACTIVE' | 'SUSPENDED';
  deletedAt?: string | null;
  skills?: Skill[];
};

type Worker = {
  id: string;
  code: string;
  fullName: string;
  phone: string;
  area: string;
  status: 'ACTIVE' | 'SUSPENDED';
  skillIds: string[];
  skillNames: string[];
};

const PAGE_SIZE = 10;

export default function WorkersSection() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  // Bộ lọc
  const [searchText, setSearchText] = useState('');
  const [searchPhone, setSearchPhone] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);

  // Form thêm / sửa
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [workerCode, setWorkerCode] = useState('');
  const [workerName, setWorkerName] = useState('');
  const [workerPhone, setWorkerPhone] = useState('');
  const [workerArea, setWorkerArea] = useState('');
  const [workerStatus, setWorkerStatus] =
    useState<'ACTIVE' | 'SUSPENDED'>('ACTIVE');
  const [workerSkills, setWorkerSkills] = useState<string[]>([]);

  // Lấy danh sách người lao động
  const fetchWorkers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch('/api/workers');
      if (!response.ok) {
        throw new Error('Không thể tải danh sách người lao động');
      }

      const result = await response.json();
      const data: ApiWorker[] = Array.isArray(result)
        ? result
        : result.data ?? [];

      const mapped: Worker[] = data.map((item) => ({
        id: String(item.id),
        code: item.code,
        fullName: item.fullName,
        phone: item.phone,
        area: item.area ?? '',
        status: item.status,
        skillIds: (item.skills ?? []).map((skill) =>
          String(skill.id),
        ),
        skillNames: (item.skills ?? []).map((skill) => skill.name),
      }));

      setWorkers(mapped);
    } catch (error) {
      console.error(error);
      setToast({
        message: 'Không thể tải danh sách người lao động',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Lấy danh sách chuyên môn
  const fetchSkills = useCallback(async () => {
    try {
      const response = await fetch('/api/skills');
      if (!response.ok) {
        throw new Error('Không thể tải danh sách chuyên môn');
      }

      const result = await response.json();
      setSkills(Array.isArray(result) ? result : result.data ?? []);
    } catch (error) {
      console.error(error);
      setToast({
        message: 'Không thể tải danh sách chuyên môn',
        type: 'error',
      });
    }
  }, []);

  useEffect(() => {
    fetchWorkers();
    fetchSkills();
  }, [fetchWorkers, fetchSkills]);

  // Danh sách khu vực hiện có
  const areaOptions = useMemo(() => {
    return [...new Set(
      workers.map((worker) => worker.area).filter(Boolean),
    )].sort((a, b) => a.localeCompare(b, 'vi'));
  }, [workers]);

  // Lọc người lao động
  const filteredWorkers = useMemo(() => {
    return workers.filter((worker) => {
      const keyword = searchText.trim().toLowerCase();
      const phone = searchPhone.trim().toLowerCase();

      const matchKeyword =
        !keyword ||
        worker.code.toLowerCase().includes(keyword) ||
        worker.fullName.toLowerCase().includes(keyword);

      const matchPhone =
        !phone || worker.phone.toLowerCase().includes(phone);

      const matchSkill =
        !filterSkill || worker.skillIds.includes(filterSkill);

      const matchArea =
        !filterArea || worker.area === filterArea;

      const matchStatus =
        !filterStatus || worker.status === filterStatus;

      return (
        matchKeyword &&
        matchPhone &&
        matchSkill &&
        matchArea &&
        matchStatus
      );
    });
  }, [
    workers,
    searchText,
    searchPhone,
    filterSkill,
    filterArea,
    filterStatus,
  ]);

  // Phân trang
  const totalPages = Math.ceil(filteredWorkers.length / PAGE_SIZE);

  const paginatedWorkers = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return filteredWorkers.slice(
      startIndex,
      startIndex + PAGE_SIZE,
    );
  }, [filteredWorkers, currentPage]);

  // Khi thay đổi bộ lọc, quay về trang 1
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchText,
    searchPhone,
    filterSkill,
    filterArea,
    filterStatus,
  ]);

  // Đảm bảo trang hiện tại hợp lệ
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Xóa bộ lọc
  const clearFilters = () => {
    setSearchText('');
    setSearchPhone('');
    setFilterSkill('');
    setFilterArea('');
    setFilterStatus('');
    setCurrentPage(1);
  };

  // Reset form
  const resetForm = () => {
    setEditingId(null);
    setWorkerCode('');
    setWorkerName('');
    setWorkerPhone('');
    setWorkerArea('');
    setWorkerStatus('ACTIVE');
    setWorkerSkills([]);
    setShowForm(false);
  };

  // Mở form thêm
  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  // Mở form sửa
  const openEditForm = (worker: Worker) => {
    setEditingId(worker.id);
    setWorkerCode(worker.code);
    setWorkerName(worker.fullName);
    setWorkerPhone(worker.phone);
    setWorkerArea(worker.area);
    setWorkerStatus(worker.status);
    setWorkerSkills(worker.skillIds);
    setShowForm(true);
  };

  // Chọn / bỏ chọn chuyên môn
  const toggleSkill = (skillId: string) => {
    setWorkerSkills((previous) =>
      previous.includes(skillId)
        ? previous.filter((id) => id !== skillId)
        : [...previous, skillId],
    );
  };

  // Thêm / cập nhật người lao động
  const saveWorker = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !workerCode.trim() ||
      !workerName.trim() ||
      !workerPhone.trim()
    ) {
      setToast({
        message: 'Vui lòng nhập đầy đủ mã, họ và tên, số điện thoại',
        type: 'error',
      });
      return;
    }

    const payload = {
      code: workerCode.trim(),
      fullName: workerName.trim(),
      phone: workerPhone.trim(),
      area: workerArea || null,
      status: workerStatus,
      skillIds: workerSkills.map(Number),
    };

    try {
      const response = await fetch(
        editingId
          ? `/api/workers/${editingId}`
          : '/api/workers',
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            editingId
              ? {
                fullName: payload.fullName,
                phone: payload.phone,
                area: payload.area,
                status: payload.status,
                skillIds: payload.skillIds,
              }
              : payload,
          ),
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.message || 'Không thể lưu người lao động',
        );
      }

      setToast({
        message: editingId
          ? 'Cập nhật người lao động thành công'
          : 'Thêm người lao động thành công',
        type: 'success',
      });

      resetForm();
      await fetchWorkers();
    } catch (error) {
      console.error(error);
      setToast({
        message: error instanceof Error
          ? error.message
          : 'Có lỗi xảy ra khi lưu dữ liệu',
        type: 'error',
      });
    }
  };

  // Xóa người lao động
  const deleteWorker = async (id: string) => {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa người lao động này?',
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/workers/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.message || 'Xóa thất bại');
      }

      setToast({
        message: 'Xóa người lao động thành công',
        type: 'success',
      });
      await fetchWorkers();
    } catch (error) {
      console.error(error);
      setToast({
        message: error instanceof Error ? error.message : 'Không thể xóa',
        type: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Tiêu đề */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            Quản lý người lao động
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Quản lý thông tin và chuyên môn người lao động
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Thêm người lao động
        </button>
      </div>

      {/* Bộ lọc */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">
            Tìm kiếm và bộ lọc
          </h3>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            Xóa bộ lọc
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Mã hoặc tên */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Mã / Tên người lao động
            </label>
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Nhập mã hoặc tên..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* Chuyên môn */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Chuyên môn
            </label>
            <select
              value={filterSkill}
              onChange={(e) => setFilterSkill(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Tất cả chuyên môn</option>
              {skills.map((skill) => (
                <option key={skill.id} value={String(skill.id)}>
                  {skill.name}
                </option>
              ))}
            </select>
          </div>

          {/* Số điện thoại */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Số điện thoại
            </label>
            <input
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              placeholder="Nhập số điện thoại..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* Khu vực */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Khu vực
            </label>
            <select
              value={filterArea}
              onChange={(e) => setFilterArea(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Tất cả khu vực</option>
              {areaOptions.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          {/* Trạng thái */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Trạng thái
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="SUSPENDED">Tạm ngưng</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bảng dữ liệu */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h3 className="font-semibold text-gray-800">
            Danh sách người lao động
          </h3>

          <span className="text-sm text-gray-500">
            Tổng: {filteredWorkers.length} người
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-3">STT</th>
                <th className="px-5 py-3">Mã người lao động</th>
                <th className="px-5 py-3">Họ và tên</th>
                <th className="px-5 py-3">Số điện thoại</th>
                <th className="px-5 py-3">Khu vực</th>
                <th className="px-5 py-3">Chuyên môn</th>
                <th className="px-5 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-gray-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : paginatedWorkers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-gray-500">
                    Không tìm thấy người lao động phù hợp
                  </td>
                </tr>
              ) : (
                paginatedWorkers.map((worker, index) => (
                  <tr key={worker.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      {(currentPage - 1) * PAGE_SIZE + index + 1}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-800">
                      {worker.code}
                    </td>

                    <td className="px-5 py-4">{worker.fullName}</td>

                    <td className="px-5 py-4">{worker.phone}</td>

                    <td className="px-5 py-4">
                      {worker.area || 'Chưa cập nhật'}
                    </td>

                    <td className="max-w-[220px] px-5 py-4">
                      {worker.skillNames.length > 0
                        ? worker.skillNames.join(', ')
                        : 'Chưa xác định'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${worker.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                          }`}
                      >
                        {worker.status === 'ACTIVE'
                          ? 'Đang hoạt động'
                          : 'Tạm ngưng'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditForm(worker)}
                          className="font-medium text-blue-600 hover:text-blue-800"
                        >
                          Sửa
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteWorker(worker.id)}
                          className="font-medium text-red-600 hover:text-red-800"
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

        {/* Phân trang: chỉ hiện khi totalPages > 1 */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-5 py-4">
            <p className="text-sm text-gray-500">
              Trang {currentPage} / {totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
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
                  className={`h-9 min-w-9 rounded-lg px-3 text-sm ${currentPage === page
                    ? 'bg-blue-600 text-white'
                    : 'border text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Form thêm / sửa */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* Header form */}
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h3 className="text-lg font-bold text-gray-800">
                {editingId
                  ? 'Chỉnh sửa người lao động'
                  : 'Thêm người lao động'}
              </h3>

              <button
                type="button"
                onClick={resetForm}
                className="flex h-8 w-8 items-center justify-center rounded-full text-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                aria-label="Đóng"
              >
                ×
              </button>
            </div>

            <form onSubmit={saveWorker} className="space-y-5 p-6">
              {/* Mã */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Mã người lao động <span className="text-red-500">*</span>
                </label>

                <input
                  value={workerCode}
                  onChange={(e) => setWorkerCode(e.target.value)}
                  disabled={!!editingId}
                  required
                  placeholder="VD: NV001"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                />
              </div>

              {/* Họ tên */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Họ và tên <span className="text-red-500">*</span>
                </label>

                <input
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  required
                  placeholder="Nhập họ và tên"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>

                <input
                  type="tel"
                  value={workerPhone}
                  onChange={(e) => setWorkerPhone(e.target.value)}
                  required
                  placeholder="Nhập số điện thoại"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Khu vực */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Khu vực
                </label>

                <select
                  value={workerArea}
                  onChange={(e) => setWorkerArea(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Chọn khu vực</option>
                  {areaOptions.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>

              {/* Chuyên môn */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Chuyên môn
                </label>

                <div className="grid grid-cols-1 gap-3 rounded-lg border border-gray-200 p-4 sm:grid-cols-2">
                  {skills.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      Chưa có chuyên môn
                    </p>
                  ) : (
                    skills.map((skill) => (
                      <label
                        key={skill.id}
                        className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
                      >
                        <input
                          type="checkbox"
                          checked={workerSkills.includes(String(skill.id))}
                          onChange={() => toggleSkill(String(skill.id))}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600"
                        />
                        {skill.name}
                      </label>
                    ))
                  )}
                </div>

                <p className="mt-1.5 text-xs text-gray-500">
                  Có thể chọn nhiều chuyên môn.
                </p>
              </div>

              {/* Trạng thái */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Trạng thái
                </label>

                <select
                  value={workerStatus}
                  onChange={(e) =>
                    setWorkerStatus(
                      e.target.value as 'ACTIVE' | 'SUSPENDED',
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="ACTIVE">Đang hoạt động</option>
                  <option value="SUSPENDED">Tạm ngưng</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {editingId ? 'Lưu thay đổi' : 'Thêm người lao động'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
