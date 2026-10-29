import { ConflictException, Injectable } from "@nestjs/common";
import { UserRepository } from "../repositories/user.repository";
import { Role } from "../common/enums/role.enum";
import { compare, hash } from "bcrypt";
import { User } from "../entities/user.entity";

@Injectable()
export class UserService {
    constructor(private readonly userRepository: UserRepository) {}

    findByEmail(email: string){
        return this.userRepository.findByEmail(email);
    }

    findById(id: string){
        return this.userRepository.findById(id);
    }

    async create(input: { email: string; password: string; role: Role }){
        const email = this.normalize(input.email);
        
        if(await this.userRepository.findByEmail(email)){
            throw new ConflictException('Email đã tồn tại');
        }

        const user = await this.userRepository.save({
            email,
            passwordHash: await hash(input.password, 12),
            role: input.role,
        });
        
        return this.toPublic(user);
    }

    verifyPassword(user: User, plain: string): Promise<boolean> {
        return compare(plain, user.passwordHash);
    }

    private toPublic(user: User){
        return {
            id: user.id,
            email: user.email,
            role: user.role,
        };
    }

    private normalize(email: string): string {
        return email.trim().toLowerCase();
    }
}