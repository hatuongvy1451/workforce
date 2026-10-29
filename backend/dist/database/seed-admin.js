"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const role_enum_1 = require("../common/enums/role.enum");
const user_service_1 = require("../services/user.service");
async function run() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule, { logger: ['error'] });
    const config = app.get(config_1.ConfigService);
    const users = app.get(user_service_1.UserService);
    const email = config.getOrThrow('ADMIN_EMAIL');
    const password = config.getOrThrow('ADMIN_PASSWORD');
    if (await users.findByEmail(email)) {
        console.log('Tài khoản admin đã tồn tại:', email);
    }
    else {
        await users.create({ email, password, role: role_enum_1.Role.ADMIN });
        console.log('Đã tạo tài khoản admin:', email);
    }
    await app.close();
}
run().catch((err) => {
    console.error(err);
    process.exit(1);
});
//# sourceMappingURL=seed-admin.js.map