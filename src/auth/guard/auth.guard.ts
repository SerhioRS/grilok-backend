import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class CookieAuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly redisService: RedisService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();

        // Пробуем получить токен из кук
        let token = request.cookies?.['access_token'];

        // Если нет в куках, пробуем из заголовка Authorization
        if (!token) {
            const authHeader = request.headers['authorization'];
            if (authHeader && authHeader.startsWith('Bearer ')) {
                token = authHeader.split(' ')[1];
            }
        }

        // Отладочная информация
        console.log('Cookies received:', request.cookies);
        console.log('Auth header:', request.headers['authorization']);
        console.log('Token found:', !!token);

        if (!token) {
            throw new UnauthorizedException('Токен не предоставлен');
        }

        try {
            // Верифицируем токен
            const payload = this.jwtService.verify(token);

            // Проверяем токен в Redis
            const redisToken = await this.redisService.get(`access:${payload.userId}`);

            if (!redisToken || redisToken !== token) {
                console.log('Token not found in Redis or mismatch');
                throw new UnauthorizedException('Токен недействителен');
            }

            // Добавляем пользователя в запрос
            request.user = payload;



            return true;

        } catch (error) {
            console.log('JWT verification error:', error.message);

            // Если токен истек
            if (error.name === 'TokenExpiredError') {
                throw new UnauthorizedException('Токен истек');
            }

            // Если токен невалидный
            if (error.name === 'JsonWebTokenError') {
                throw new UnauthorizedException('Неверный токен');
            }

            throw new UnauthorizedException('Токен недействителен');
        }
    }
}