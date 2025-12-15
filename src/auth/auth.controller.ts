import {Controller, Post, Get, Body, UseGuards, Req, Res, UnauthorizedException} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CookieAuthGuard } from "./guard/auth.guard";
import type { Request, Response } from "express";

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
    ) {}

    @Post('login/telegram')
    async telegramAuth(
        @Body() body: { telegramId: number; phone: string; tag: string },
        @Res({ passthrough: true }) res: Response,
    ) {
        const { telegramId, tag, phone } = body;

        const data = await this.authService.loginOrRegisterTelegram(
            telegramId,
            phone,
            tag
        );

        // Устанавливаем куки с правильными настройками
        res.cookie('access_token', data.access_token, {
            httpOnly: true,
            secure: false, // false для localhost, true для production
            sameSite: 'lax', // или 'none' если нужно работать с разными доменами
            maxAge: 15 * 60 * 1000, // 15 минут
        });

        res.cookie('refresh_token', data.refresh_token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 дней
        });

        return {
            message: 'Авторизация успешна',
            user: data.user,
        };
    }

    @Post('refresh')
    async refreshToken(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response
    ) {
        const refreshToken = req.cookies?.['refresh_token'];

        if (!refreshToken) {
            throw new UnauthorizedException('Refresh токен отсутствует');
        }

        const tokens = await this.authService.refreshToken(refreshToken);

        // Обновляем куки
        res.cookie('access_token', tokens.access_token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000,
        });

        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return {
            message: 'Токены обновлены',
            access_token: tokens.access_token,
        };
    }

    @Post('logout')
    @UseGuards(CookieAuthGuard)
    async logout(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response
    ) {
        const userId = (req as any).user.userId;
        console.log(userId);
        await this.authService.logout(userId);

        // Очищаем куки
        res.clearCookie('access_token');
        res.clearCookie('refresh_token');

        return { message: 'Выход выполнен успешно' };
    }

    @Get('me')
    @UseGuards(CookieAuthGuard)
    async getMe(@Req() req: Request) {
        const userId = (req as any).user.telegramId;
        console.log(userId)
        console.log('id - ', userId)
        return await this.authService.getMe(userId);
    }
}