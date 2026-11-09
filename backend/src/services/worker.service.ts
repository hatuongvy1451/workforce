import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { WorkerRepository } from '../repositories/worker.repository';
import { SkillRepository } from '../repositories/skill.repository';
import { Worker } from '../entities/worker.entity';
import { Skill } from '../entities/skill.entity';
import { CreateWorkerDto } from '../dto/worker/create-worker.dto';
import { UpdateWorkerDto } from '../dto/worker/update-worker.dto';
import { UserService } from './user.service';
import { Role } from '../common/enums/role.enum';
import { In } from 'typeorm';

@Injectable()
export class WorkerService {
  constructor(
    private readonly workerRepository: WorkerRepository,
    private readonly skillRepository: SkillRepository,
    private readonly userService: UserService,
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

  // Tạo người lao động và tài khoản đăng nhập
  async create(data: CreateWorkerDto): Promise<Worker> {
    // 1. Kiểm tra họ tên
    if (!data.fullName?.trim()) {
      throw new BadRequestException('Họ tên không được để trống');
    }

    // 2. Kiểm tra số điện thoại
    if (!data.phone?.trim()) {
      throw new BadRequestException('Số điện thoại không được để trống');
    }

    const phone = data.phone.trim();

    const existingPhone =
      await this.workerRepository.findByPhone(phone);

    if (existingPhone) {
      throw new ConflictException('Số điện thoại đã được sử dụng');
    }

    // 3. Kiểm tra email
    const email = data.email.trim().toLowerCase();

    const existingUser = await this.userService.findByEmail(email);

    if (existingUser) {
      throw new ConflictException('Email đã tồn tại');
    }

    // 4. Kiểm tra chuyên môn
    const skillIds = data.skillIds || [];
    const skills = await this.skillRepository.findByIds(skillIds);

    if (skills.length !== skillIds.length) {
      throw new BadRequestException(
        'Một hoặc nhiều chuyên môn không tồn tại.',
      );
    }

    // 5. Tạo tài khoản đăng nhập
    const user = await this.userService.create({
      email,
      password: data.password,
      role: Role.WORKER,
    });

    // 6. Kiểm tra tài khoản đã được liên kết với người lao động khác
    const existingWorker =
      await this.workerRepository.findByUserId(user.id);

    if (existingWorker) {
      throw new ConflictException(
        'Tài khoản này đã được liên kết với người lao động khác',
      );
    }

    // 7. Tạo hồ sơ và liên kết chuyên môn
    return this.workerRepository.create({
      userId: user.id,
      fullName: data.fullName.trim(),
      phone,
      area: data.area?.trim() || null,
      status: 'ACTIVE',
      skills,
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

    // Kiểm tra số điện thoại
    if (
      updateData.phone !== undefined &&
      !updateData.phone.trim()
    ) {
      throw new BadRequestException(
        'Số điện thoại không được để trống',
      );
    }

    // Kiểm tra số điện thoại trùng
    if (updateData.phone !== undefined) {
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

    // Kiểm tra và lấy chuyên môn
    let skills: Skill[] | undefined;

    if (updateData.skillIds !== undefined) {
      skills = await this.skillRepository.findByIds(
        updateData.skillIds,
      );

      if (skills.length !== updateData.skillIds.length) {
        throw new BadRequestException(
          'Một hoặc nhiều chuyên môn không tồn tại.',
        );
      }
    }

    // Cập nhật thông tin và chuyên môn
    const updatedWorker =
      await this.workerRepository.update(
        id,
        {
          fullName: updateData.fullName?.trim(),
          phone: updateData.phone?.trim(),
          area:
            updateData.area !== undefined &&
              updateData.area !== null
              ? updateData.area.trim() || null
              : updateData.area,
          status: updateData.status,
        },
        skills,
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