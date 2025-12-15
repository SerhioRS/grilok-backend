import { Update, Start, Ctx, On } from 'nestjs-telegraf';
import { Context } from 'telegraf';

export interface ITelegramAuthResponse {
    access_token: string;
    refresh_token: string;
}

@Update()
class AppUpdate {
    @Start()
    public async startCommand(@Ctx() ctx: Context) {
        await ctx.reply(
            'Для авторизации нужно отправить свой номер телефона',
            {
                reply_markup: {
                    keyboard: [
                        [
                            {
                                text: '📱 Отправить номер телефона',
                                request_contact: true,
                            },
                        ],
                    ],
                    resize_keyboard: true,
                    one_time_keyboard: true,
                },
            },
        );
    }

    @On('contact')
    async onContact(@Ctx() ctx: Context) {
        const msg = ctx.message as any;
        const phone: string = String(msg?.contact?.phone_number);
        const telegramId: number = Number(msg?.contact?.user_id);
        const tag: string = String(msg.from.username);

        const url: string = `http://localhost:3000/authTelegram?phone=${phone}&telegramId=${telegramId}&tag=${tag}`;

        await ctx.reply(`Вы авторизованы! Перейдите по ссылке для подтверждения ${url}`,
            {
                // reply_markup:{
                //     inline_keyboard: [
                //         [
                //             {text: "подтвердить", url:url}
                //         ]
                //     ]
                // }
            });
    }
}

export default AppUpdate
