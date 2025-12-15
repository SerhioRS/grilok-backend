import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class CookieOrBearerAuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly redisService: RedisService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const req = context.switchToHttp().getRequest();

        let token: string | undefined;
        const authHeader = req.headers['authorization'];
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        }

        if (!token && req.cookies) {
            token = req.cookies['access_token'];
        }

        if (!token) {
            throw new UnauthorizedException('Нет токена');
        }

        let payload: any;
        try{
            payload = this.jwtService.verify(token);
        } catch {
            throw new UnauthorizedException('Токен недействителен');
        }

        const redisToken = await this.redisService.get(`access:${payload.userId}`);
        if (!redisToken || redisToken !== token) {
            throw new UnauthorizedException('Токен недействителен или истёк');
        }

        req.user = payload;
        return true;
    }
}
