import { Module } from '@nestjs/common';

import {TelegrafModule} from "nestjs-telegraf";
import AppUpdate from './app.update';

@Module({
    imports: [
        TelegrafModule.forRoot({
            token: process.env.TELEGRAM_BOT_TOKEN || '8159917373:AAEF-sD14uEOg2BlDFndCV8sfv5QfcXmiek',
        }),
    ],
  controllers: [],
  providers: [AppUpdate],
})
export class TelegramBotModule {}
