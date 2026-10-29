"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseConfig = void 0;
const databaseConfig = (config) => ({
    type: 'postgres',
    host: config.getOrThrow('DB_HOST'),
    port: Number(config.getOrThrow('DB_PORT')),
    username: config.getOrThrow('DB_USER'),
    password: config.getOrThrow('DB_PASSWORD'),
    database: config.getOrThrow('DB_NAME'),
    autoLoadEntities: true,
    synchronize: false,
});
exports.databaseConfig = databaseConfig;
//# sourceMappingURL=database.config.js.map