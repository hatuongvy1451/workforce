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
exports.Task = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("./company.entity");
const skill_entity_1 = require("./skill.entity");
const task_assignment_entity_1 = require("./task-assignment.entity");
const service_type_entity_1 = require("./service-type.entity");
const task_feedback_entity_1 = require("./task-feedback.entity");
let Task = class Task {
    id;
    code;
    companyId;
    company;
    title;
    description;
    skillId;
    skill;
    location;
    startDate;
    dueDate;
    priority;
    status;
    deletedAt;
    assignments;
    serviceTypeId;
    serviceType;
    feedbacks;
};
exports.Task = Task;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ type: 'bigint' }),
    __metadata("design:type", String)
], Task.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', unique: true }),
    __metadata("design:type", String)
], Task.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'company_id',
        type: 'bigint',
        nullable: true,
    }),
    __metadata("design:type", Object)
], Task.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, (company) => company.tasks, {
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id' }),
    __metadata("design:type", Object)
], Task.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Task.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Task.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'skill_id', type: 'integer', nullable: true }),
    __metadata("design:type", Object)
], Task.prototype, "skillId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => skill_entity_1.Skill, (skill) => skill.tasks, {
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'skill_id' }),
    __metadata("design:type", Object)
], Task.prototype, "skill", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Task.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Task.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'due_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Task.prototype, "dueDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: 'NORMAL' }),
    __metadata("design:type", String)
], Task.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: 'UNASSIGNED' }),
    __metadata("design:type", String)
], Task.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'deleted_at',
        type: 'timestamptz',
        nullable: true,
    }),
    __metadata("design:type", Object)
], Task.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => task_assignment_entity_1.TaskAssignment, (assignment) => assignment.task),
    __metadata("design:type", Array)
], Task.prototype, "assignments", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'service_type_id', type: 'integer', nullable: true }),
    __metadata("design:type", Object)
], Task.prototype, "serviceTypeId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => service_type_entity_1.ServiceType, (serviceType) => serviceType.tasks, {
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'service_type_id' }),
    __metadata("design:type", Object)
], Task.prototype, "serviceType", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => task_feedback_entity_1.TaskFeedback, (feedback) => feedback.task),
    __metadata("design:type", Array)
], Task.prototype, "feedbacks", void 0);
exports.Task = Task = __decorate([
    (0, typeorm_1.Entity)('tasks')
], Task);
//# sourceMappingURL=task.entity.js.map