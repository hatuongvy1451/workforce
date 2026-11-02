export declare class UpdateTaskStatusDto {
    status: 'UNASSIGNED' | 'OPEN' | 'ACCEPTED' | 'REJECTED' | 'CLOSED';
    reason?: string;
}
