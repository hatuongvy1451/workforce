import { 
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../common/enums/role.enum';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn({ type: 'bigint' })
    id: string;

    @Column({type: 'text', unique: true})
    email: string;

    @Column({name: 'password_hash', type: 'text'})
    passwordHash: string;

    @Column({type: 'text'})
    role: Role;

    @Column({type: 'boolean', default: true})
    active: boolean;

    @CreateDateColumn({name: 'created_at', type: 'timestamptz'})
    createdAt: Date;
}