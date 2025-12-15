import {Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards} from '@nestjs/common';
import { CartService } from './cart.service';
import {CookieAuthGuard} from "../auth/guard/auth.guard";

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {
  }

    @Get('/')
    @UseGuards(CookieAuthGuard)
    public async getCart(@Req() req: Request){
        const userId = (req as any).user.userId;

        return await this.cartService.getCart(userId);
    }

    @Post('/add')
    @UseGuards(CookieAuthGuard)
    public async addToCart(
        @Req() req: Request,
        @Body() body: {productId: number; quantity?: number}
    ){
        const userId = (req as any).user.userId;

        return await this.cartService.addToCart(userId, body.productId, body.quantity || 1);
    }

    @Put('/update')
    @UseGuards(CookieAuthGuard)
    public async updateCartItem(
        @Req() req: Request,
        @Body() body: {productId: number; quantity: number}
    ){
        const userId = (req as any).user.userId;

        return await this.cartService.updateCartItem(userId, body.productId, body.quantity);
    }

    @Delete('/delete')
    @UseGuards(CookieAuthGuard)
    public async removeFromCart(
        @Req() req: Request,
        @Param('productId') productId: number
    ){
      const userId = (req as any).user.userId;

      return await this.cartService.removeFromCart(userId, productId);
    }

    @Put('/remove/:productId')
    @UseGuards(CookieAuthGuard)
    public async removeItem(@Req() req: Request, @Param('productId') productId: number){
      const userId = (req as any).user.userId;
      return await this.cartService.removeItem(userId, productId);
    }

    @Delete('/clear-cart')
    @UseGuards(CookieAuthGuard)
    public async clearCartItems(@Req() req: Request){
      const userId = (req as any).user.userId;
      return await this.cartService.clearCart(userId);
    }

}
