import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
    private client = new Redis({
        host: process.env.REDIS_HOST || 'Redis-7.2',
        port:  Number(process.env.REDIS_HOST) || 6379,
    });

    public async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        if(ttlSeconds) {
            await this.client.set(key, value, 'EX', ttlSeconds);
        } else {
            await this.client.set(key, value);
        }
    }

    public async get(key: string): Promise<string | any> {
        return this.client.get(key);
    }

    public async delete(key: string): Promise<void> {
        await this.client.del(key)
    }

    public async update(key: string, value: string, ttlSeconds?: number): Promise<void> {
        await this.delete(key);
        return await this.set(key, value, ttlSeconds);
    }
}
