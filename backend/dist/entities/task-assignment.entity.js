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
exports.TaskAssignment = void 0;
const typeorm_1 = require("typeorm");
const task_entity_1 = require("../entities/task.entity");
const worker_entity_1 = require("../entities/worker.entity");
const user_entity_1 = require("../entities/user.entity");
let TaskAssignment = class TaskAssignment {
    id;
    taskId;
    task;
    workerId;
    worker;
    assignedBy;
    assignedByUser;
    assignedAt;
    endedAt;
    endReason;
};
exports.TaskAssignment = TaskAssignment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ type: 'bigint' }),
    __metadata("design:type", String)
], TaskAssignment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'task_id', type: 'bigint' }),
    __metadata("design:type", String)
], TaskAssignment.prototype, "taskId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => task_entity_1.Task),
    (0, typeorm_1.JoinColumn)({ name: 'task_id' }),
    __metadata("design:type", task_entity_1.Task)
], TaskAssignment.prototype, "task", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'worker_id', type: 'bigint' }),
    __metadata("design:type", String)
], TaskAssignment.prototype, "workerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => worker_entity_1.Worker),
    (0, typeorm_1.JoinColumn)({ name: 'worker_id' }),
    __metadata("design:type", worker_entity_1.Worker)
], TaskAssignment.prototype, "worker", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assigned_by', type: 'bigint', nullable: true }),
    __metadata("design:type", Object)
], TaskAssignment.prototype, "assignedBy", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'assigned_by' }),
    __metadata("design:type", Object)
], TaskAssignment.prototype, "assignedByUser", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({
        name: 'assigned_at',
        type: 'timestamptz',
    }),
    __metadata("design:type", Date)
], TaskAssignment.prototype, "assignedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'ended_at',
        type: 'timestamptz',
        nullable: true,
    }),
    __metadata("design:type", Object)
], TaskAssignment.prototype, "endedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'end_reason',
        type: 'text',
        nullable: true,
    }),
    __metadata("design:type", Object)
], TaskAssignment.prototype, "endReason", void 0);
exports.TaskAssignment = TaskAssignment = __decorate([
    (0, typeorm_1.Entity)('task_assignments')
], TaskAssignment);
//# sourceMappingURL=task-assignment.entity.js.map