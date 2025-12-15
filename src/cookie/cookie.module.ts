import {Global, Module} from '@nestjs/common';
import { CookieService } from './cookie.service';
import { CookieController } from './cookie.controller';

@Global()
@Module({
    controllers: [CookieController],
    providers: [CookieService],
    exports: [CookieService]
})
export class CookieModule {}