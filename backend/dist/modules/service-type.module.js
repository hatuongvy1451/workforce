"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceTypeModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const service_type_entity_1 = require("../entities/service-type.entity");
const service_type_controller_1 = require("../controllers/service-type.controller");
const service_type_service_1 = require("../services/service-type.service");
const service_type_repository_1 = require("../repositories/service-type.repository");
let ServiceTypeModule = class ServiceTypeModule {
};
exports.ServiceTypeModule = ServiceTypeModule;
exports.ServiceTypeModule = ServiceTypeModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([service_type_entity_1.ServiceType])],
        controllers: [service_type_controller_1.ServiceTypeController],
        providers: [service_type_service_1.ServiceTypeService, service_type_repository_1.ServiceTypeRepository],
        exports: [service_type_service_1.ServiceTypeService],
    })
], ServiceTypeModule);
//# sourceMappingURL=service-type.module.js.map