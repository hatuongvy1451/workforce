"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const task_entity_1 = require("../entities/task.entity");
const task_assignment_entity_1 = require("../entities/task-assignment.entity");
const task_feedback_entity_1 = require("../entities/task-feedback.entity");
const task_history_entity_1 = require("../entities/task-history.entity");
const worker_entity_1 = require("../entities/worker.entity");
const user_entity_1 = require("../entities/user.entity");
const task_repository_1 = require("../repositories/task.repository");
const task_service_1 = require("../services/task.service");
const task_controller_1 = require("../controllers/task.controller");
const mail_module_1 = require("./mail.module");
let TaskModule = class TaskModule {
};
exports.TaskModule = TaskModule;
exports.TaskModule = TaskModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                task_entity_1.Task,
                task_assignment_entity_1.TaskAssignment,
                task_feedback_entity_1.TaskFeedback,
                task_history_entity_1.TaskHistory,
                worker_entity_1.Worker,
                user_entity_1.User,
            ]),
            mail_module_1.MailModule,
        ],
        controllers: [task_controller_1.TaskController],
        providers: [
            task_repository_1.TaskRepository,
            task_service_1.TaskService,
        ],
        exports: [task_service_1.TaskService],
    })
], TaskModule);
//# sourceMappingURL=task.module.js.map