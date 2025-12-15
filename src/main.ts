import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from "cookie-parser";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
      origin: ['http://localhost:3000', 'http://26.20.253.51:3000'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: [
          'Content-Type',
          'Authorization',
          'Accept',
          'Origin',
          'X-Requested-With',
          'Access-Control-Allow-Headers',
          'Access-Control-Allow-Origin',
      ],
      exposedHeaders: ['Set-Cookie']
  });

  app.use(cookieParser());

  await app.listen(process.env.PORT ?? 5000);
}

bootstrap();
