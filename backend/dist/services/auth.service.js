"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const user_service_1 = require("./user.service");
const role_enum_1 = require("../common/enums/role.enum");
const skill_entity_1 = require("../entities/skill.entity");
const worker_entity_1 = require("../entities/worker.entity");
let AuthService = class AuthService {
    users;
    jwt;
    dataSource;
    constructor(users, jwt, dataSource) {
        this.users = users;
        this.jwt = jwt;
        this.dataSource = dataSource;
    }
    async register(dto) {
        return this.dataSource.transaction(async (manager) => {
            const user = await this.users.create({
                email: dto.email,
                password: dto.password,
                role: dto.role,
            });
            if (dto.role === role_enum_1.Role.OWNER) {
                return user;
            }
            if (!dto.fullName) {
                throw new common_1.BadRequestException('Người lao động cần nhập họ tên.');
            }
            if (!dto.phone) {
                throw new common_1.BadRequestException('Người lao động cần nhập số điện thoại.');
            }
            if (!dto.skillIds) {
                throw new common_1.BadRequestException('Người lao động cần chọn chuyên môn.');
            }
            const workerRepository = manager.getRepository(worker_entity_1.Worker);
            const skillRepository = manager.getRepository(skill_entity_1.Skill);
            const skills = await skillRepository.findBy({
                id: (0, typeorm_1.In)(dto.skillIds),
            });
            if (skills.length !== dto.skillIds.length) {
                throw new common_1.BadRequestException('Có chuyên môn không hợp lệ');
            }
            const code = `WORKER-${Date.now()}`;
            const worker = workerRepository.create({
                code,
                userId: user.id,
                fullName: dto.fullName,
                phone: dto.phone,
                area: dto.area ?? null,
                status: 'ACTIVE',
                skills,
            });
            await workerRepository.save(worker);
            return {
                message: 'Đăng ký người lao động thành công',
                user,
                worker,
            };
        });
    }
    async login(dto) {
        const user = await this.users.findByEmail(dto.email);
        const valid = user && user.active && (await this.users.verifyPassword(user, dto.password));
        if (!user || !valid) {
            throw new common_1.UnauthorizedException('Email hoặc mật khẩu không đúng');
        }
        const payload = { sub: user.id, email: user.email, role: user.role };
        return {
            accessToken: await this.jwt.signAsync(payload),
            user: { id: user.id, email: user.email, role: user.role },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_service_1.UserService,
        jwt_1.JwtService,
        typeorm_1.DataSource])
], AuthService);
//# sourceMappingURL=auth.service.js.map