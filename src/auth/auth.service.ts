import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from "@nestjs/jwt";
import { RedisService } from "../redis/redis.service";
import { UserService } from "../user/user.service";

@Injectable()
export class AuthService {
    constructor(
        private readonly redisService: RedisService,
        private readonly userService: UserService,
        private readonly jwtService: JwtService,
    ) {}

    public async loginOrRegisterTelegram(
        telegramId: number,
        phone: string,
        telegramTag: string
    ) {
        let user = await this.userService.findByTelegramId(telegramId);

        if (!user) {
            user = await this.userService.createUser({
                telegram_id: telegramId,
                telephone: phone,
                telegram_tag: telegramTag
            });
        }

        const payload = { userId: user.id };

        // Генерируем токены
        const accessToken = this.jwtService.sign(payload, {
            expiresIn: '15m',
            secret: process.env.SECRET_TOKEN_JWT
        });

        const refreshToken = this.jwtService.sign(payload, {
            expiresIn: '7d',
            secret: process.env.SECRET_TOKEN_JWT
        });

        // Сохраняем refresh токен в базе
        await this.userService.saveRefreshToken(user.id, refreshToken);

        // Сохраняем в Redis
        await this.redisService.set(`access:${user.id}`, accessToken, 900); // 15 минут
        await this.redisService.set(`refresh:${user.id}`, refreshToken, 604800); // 7 дней

        return {
            access_token: accessToken,
            refresh_token: refreshToken,
            user: user,
        };
    }

    public async refreshToken(refreshToken: string) {
        try {
            // Верифицируем refresh токен
            const payload = this.jwtService.verify(refreshToken, {
                secret: process.env.SECRET_TOKEN_JWT
            });

            // Проверяем refresh токен в Redis
            const savedRefreshToken = await this.redisService.get(`refresh:${payload.userId}`);

            if (!savedRefreshToken || savedRefreshToken !== refreshToken) {
                throw new UnauthorizedException("Refresh токен недействителен");
            }

            // Генерируем новые токены
            const newAccessToken = this.jwtService.sign(
                { userId: payload.userId },
                {
                    expiresIn: '15m',
                    secret: process.env.SECRET_TOKEN_JWT
                }
            );

            const newRefreshToken = this.jwtService.sign(
                { userId: payload.userId },
                {
                    expiresIn: '7d',
                    secret: process.env.SECRET_TOKEN_JWT
                }
            );

            // Обновляем в Redis
            await this.redisService.set(`access:${payload.userId}`, newAccessToken, 900);
            await this.redisService.set(`refresh:${payload.userId}`, newRefreshToken, 604800);

            // Обновляем в базе данных
            await this.userService.saveRefreshToken(payload.userId, newRefreshToken);

            return {
                access_token: newAccessToken,
                refresh_token: newRefreshToken,
            };

        } catch (error) {
            throw new UnauthorizedException('Refresh токен недействителен');
        }
    }

    public async getMe(userId: number) {
        const user = await this.userService.findByTelegramId(userId);
        if (!user) {
            throw new UnauthorizedException('Пользователь не найден');
        }
        return user;
    }

    public async logout(userId: number): Promise<void> {
        await this.redisService.delete(`access:${userId}`);
        await this.redisService.delete(`refresh:${userId}`);
        await this.userService.deleteRefreshToken(userId);
        console.log('logout');
    }


}