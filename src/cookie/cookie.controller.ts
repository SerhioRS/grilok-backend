import {Body, Controller, Get, Post, Res} from '@nestjs/common';
import { CookieService } from './cookie.service';
import type {Response} from 'express';

@Controller('cookie')
export class CookieController {
  constructor(private readonly cookieService: CookieService) {}




}
