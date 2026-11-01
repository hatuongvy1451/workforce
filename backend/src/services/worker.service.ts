import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { WorkerRepository } from '../repositories/worker.repository';
import { Worker } from '../entities/worker.entity';
import { CreateWorkerDto } from '../dto/worker/create-worker.dto';
import { UpdateWorkerDto } from '../dto/worker/update-worker.dto';

@Injectable()
export class WorkerService {
  constructor(
    private readonly workerRepository: WorkerRepository,
  ) { }

  // Lấy danh sách người lao động
  async findAll(): Promise<Worker[]> {
    return this.workerRepository.findAll();
  }

  // Tìm người lao động theo ID
  async findById(id: string): Promise<Worker> {
    const worker = await this.workerRepository.findById(id);

    if (!worker) {
      throw new NotFoundException(
        `Không tìm thấy người lao động với ID ${id}`,
      );
    }

    return worker;
  }

  // Tìm người lao động theo userId
  async findByUserId(userId: string): Promise<Worker> {
    const worker = await this.workerRepository.findByUserId(userId);

    if (!worker) {
      throw new NotFoundException(
        `Không tìm thấy người lao động với userId ${userId}`,
      );
    }

    return worker;
  }

  // Tạo người lao động
  async create(data: CreateWorkerDto): Promise<Worker> {
    // Kiểm tra dữ liệu bắt buộc
    if (!data.code?.trim()) {
      throw new BadRequestException(
        'Mã người lao động không được để trống',
      );
    }

    if (!data.fullName?.trim()) {
      throw new BadRequestException(
        'Họ tên không được để trống',
      );
    }

    if (!data.phone?.trim()) {
      throw new BadRequestException(
        'Số điện thoại không được để trống',
      );
    }

    // Kiểm tra mã người lao động
    const existingCode = await this.workerRepository.findByCode(
      data.code.trim(),
    );

    if (existingCode) {
      throw new ConflictException(
        'Mã người lao động đã tồn tại',
      );
    }

    // Kiểm tra số điện thoại
    const existingPhone = await this.workerRepository.findByPhone(
      data.phone.trim(),
    );

    if (existingPhone) {
      throw new ConflictException(
        'Số điện thoại đã được sử dụng',
      );
    }

    // Kiểm tra tài khoản liên kết
    if (data.userId) {
      const existingUser = await this.workerRepository.findByUserId(
        data.userId,
      );

      if (existingUser) {
        throw new ConflictException(
          'Tài khoản này đã được liên kết với người lao động khác',
        );
      }
    }

    return this.workerRepository.create({
      code: data.code.trim(),
      userId: data.userId ?? null,
      fullName: data.fullName.trim(),
      phone: data.phone.trim(),
      area: data.area?.trim() || null,
      status: data.status ?? 'ACTIVE',
    });
  }

  // Cập nhật người lao động
  async update(
    id: string,
    data: UpdateWorkerDto,
  ): Promise<Worker> {
    await this.findById(id);

    const updateData = data;

    // Kiểm tra họ tên
    if (
      updateData.fullName !== undefined &&
      !updateData.fullName.trim()
    ) {
      throw new BadRequestException(
        'Họ tên không được để trống',
      );
    }

    // Kiểm tra số điện thoại nếu có thay đổi
    if (
      updateData.phone !== undefined &&
      updateData.phone !== ''
    ) {
      const existingPhone =
        await this.workerRepository.findByPhone(
          updateData.phone.trim(),
        );

      if (existingPhone && existingPhone.id !== id) {
        throw new ConflictException(
          'Số điện thoại đã được sử dụng',
        );
      }
    }

    const updatedWorker = await this.workerRepository.update(
      id,
      {
        ...updateData,
        fullName: updateData.fullName?.trim(),
        phone: updateData.phone?.trim(),
        area: updateData.area?.trim() || null,
      },
    );

    if (!updatedWorker) {
      throw new NotFoundException(
        'Không tìm thấy người lao động',
      );
    }

    return updatedWorker;
  }

  // Xóa mềm người lao động
  async delete(id: string): Promise<{ message: string }> {
    const worker = await this.findById(id);

    const deleted = await this.workerRepository.softDelete(
      worker.id,
    );

    if (!deleted) {
      throw new NotFoundException(
        'Không tìm thấy người lao động',
      );
    }

    return {
      message: 'Xóa người lao động thành công',
    };
  }
}