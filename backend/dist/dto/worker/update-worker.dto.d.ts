import { CreateWorkerDto } from './create-worker.dto';
declare const UpdateWorkerDto_base: import("@nestjs/common").Type<Partial<Omit<CreateWorkerDto, "code" | "userId">>>;
export declare class UpdateWorkerDto extends UpdateWorkerDto_base {
}
export {};
