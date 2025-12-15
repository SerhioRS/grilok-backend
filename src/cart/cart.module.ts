import { Module, forwardRef } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { TypeOrmModule } from "@nestjs/typeorm";
import { CartItem } from "./entities/cartItem.entity";
import { Cart } from "./entities/cart.entity";
import { UserModule } from "../user/user.module";
import { ProductModule } from "../product/product.module";
import { RedisModule } from "../redis/redis.module";
import { CookieModule } from "../cookie/cookie.module";
import { AuthModule } from "../auth/auth.module";

@Module({
    imports: [
        TypeOrmModule.forFeature([Cart, CartItem]),
        forwardRef(() => UserModule),
        forwardRef(() => ProductModule),
        RedisModule,
        CookieModule,
        AuthModule
    ],
    controllers: [CartController],
    providers: [CartService],
    exports: [CartService, TypeOrmModule]
})
export class CartModule {}