import { Global, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { ProductModule } from './product/product.module';
import { User } from "./user/entities/user";
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TelegramBotModule } from './telegram-bot/telegram-bot.module';
import { JwtModule } from "@nestjs/jwt";
import { CartModule } from './cart/cart.module';
import { Category } from "./product/entities/category.entity";
import { Product } from "./product/entities/product.entity";
import { CookieModule } from './cookie/cookie.module';
import { Cart } from "./cart/entities/cart.entity";
import { CartItem } from "./cart/entities/cartItem.entity";

@Global()
@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env'
        }),
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                type: 'mysql' as const,
                host: configService.get<string>('DB_HOST', 'MySQL-8.2'),
                port: configService.get<number>('DB_PORT', 3306),
                username: configService.get<string>('DB_USER', 'root'),
                password: configService.get<string>('DB_PASSWORD', ''),
                database: configService.get<string>('DB_DATABASE', 'grilok_db'),
                entities: [User, Category, Product, Cart, CartItem],
                synchronize: configService.get<boolean>('IS_PRODUCTION', false),
                logging: configService.get<boolean>('DB_LOGGING', false),
            }),
            inject: [ConfigService],
        }),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => {
                const expiresIn = configService.get<string>('JWT_EXPIRES_IN', '7d');
                return {
                    global: true,
                    secret: configService.get<string>('SECRET_TOKEN_JWT', 'SECRET_TOKEN_KEY'),
                    signOptions: {
                        // Преобразуем строку в число (секунды)
                        // '7d' -> 7 * 24 * 60 * 60 = 604800 секунд
                        expiresIn: parseJwtExpiresIn(expiresIn)
                    }
                };
            },
            inject: [ConfigService]
        }),
        UserModule,
        ProductModule,
        RedisModule,
        AuthModule,
        TelegramBotModule,
        CartModule,
        CookieModule,
    ],
    controllers: [AppController],
    providers: [AppService],
    exports: [JwtModule]
})
export class AppModule {}

function parseJwtExpiresIn(expiresIn: string): number {
    if (!expiresIn) return 604800;

    const numericValue = parseInt(expiresIn);
    if (!isNaN(numericValue)) return numericValue;

    const match = expiresIn.match(/^(\d+)([dhms])$/);
    if (!match) return 604800;

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
        case 'd': return value * 24 * 60 * 60;
        case 'h': return value * 60 * 60;
        case 'm': return value * 60;
        case 's': return value;
        default: return 604800;
    }
}