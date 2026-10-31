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
exports.TaskFeedback = void 0;
const typeorm_1 = require("typeorm");
const task_entity_1 = require("../entities/task.entity");
const task_assignment_entity_1 = require("../entities/task-assignment.entity");
const user_entity_1 = require("../entities/user.entity");
let TaskFeedback = class TaskFeedback {
    id;
    taskId;
    task;
    assignmentId;
    assignment;
    reason;
    content;
    status;
    resolutionNote;
    createdAt;
    resolvedBy;
    resolvedByUser;
    resolvedAt;
};
exports.TaskFeedback = TaskFeedback;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ type: 'bigint' }),
    __metadata("design:type", String)
], TaskFeedback.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'task_id', type: 'bigint' }),
    __metadata("design:type", String)
], TaskFeedback.prototype, "taskId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => task_entity_1.Task),
    (0, typeorm_1.JoinColumn)({ name: 'task_id' }),
    __metadata("design:type", task_entity_1.Task)
], TaskFeedback.prototype, "task", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assignment_id', type: 'bigint' }),
    __metadata("design:type", String)
], TaskFeedback.prototype, "assignmentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => task_assignment_entity_1.TaskAssignment),
    (0, typeorm_1.JoinColumn)({ name: 'assignment_id' }),
    __metadata("design:type", task_assignment_entity_1.TaskAssignment)
], TaskFeedback.prototype, "assignment", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], TaskFeedback.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], TaskFeedback.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: 'OPEN' }),
    __metadata("design:type", String)
], TaskFeedback.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'resolution_note', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], TaskFeedback.prototype, "resolutionNote", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({
        name: 'created_at',
        type: 'timestamptz',
    }),
    __metadata("design:type", Date)
], TaskFeedback.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'resolved_by', type: 'bigint', nullable: true }),
    __metadata("design:type", Object)
], TaskFeedback.prototype, "resolvedBy", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'resolved_by' }),
    __metadata("design:type", Object)
], TaskFeedback.prototype, "resolvedByUser", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'resolved_at',
        type: 'timestamptz',
        nullable: true,
    }),
    __metadata("design:type", Object)
], TaskFeedback.prototype, "resolvedAt", void 0);
exports.TaskFeedback = TaskFeedback = __decorate([
    (0, typeorm_1.Entity)('task_feedback')
], TaskFeedback);
//# sourceMappingURL=task-feedback.entity.js.map