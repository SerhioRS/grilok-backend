import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { TypeOrmModule } from "@nestjs/typeorm";
import { Product } from "./entities/product.entity";
import { Category } from "./entities/category.entity";
import {RedisModule} from "../redis/redis.module";
import {RedisService} from "../redis/redis.service";

@Module({
    imports: [
        TypeOrmModule.forFeature([Product, Category]),
        RedisModule
    ],
    controllers: [ProductController],
    providers: [ProductService, RedisService],
    exports: [ProductService]
})
export class ProductModule {}