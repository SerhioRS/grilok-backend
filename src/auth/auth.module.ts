import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from "@nestjs/jwt";
import { UserModule } from "../user/user.module";
import { CookieAuthGuard } from "./guard/auth.guard";

@Module({
    imports: [
        UserModule,
        JwtModule
    ],
    controllers: [AuthController],
    providers: [AuthService, CookieAuthGuard],
    exports: [AuthService, CookieAuthGuard]
})
export class AuthModule {}