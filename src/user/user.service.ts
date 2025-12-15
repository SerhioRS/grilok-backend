import { Injectable } from '@nestjs/common';
import {InjectRepository} from "@nestjs/typeorm";
import {User} from "./entities/user";
import {Repository} from "typeorm";

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ){}

    public async findByTelegramId(telegramId: number): Promise<User | null> {
        return this.userRepository.findOne({ where: {telegram_id: telegramId} });
    }

    public async createUser(data: Partial<User>): Promise<User> {
        const user: User = this.userRepository.create(data);
        return this.userRepository.save(user);
    }

    public async isExists(userId: number) {
        return  await this.userRepository.findOne({ where: { id: userId } });
    }

    public async saveRefreshToken(userId: number, refreshToken: string): Promise<void> {
        await this.userRepository.update(userId, { refresh_token: refreshToken });
    }

    public async deleteRefreshToken(userId: number): Promise<void> {
        await this.userRepository.update(userId, { refresh_token: '' });
    }
}
