import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { AddItemDto } from './add-item.dto.js';
import { CartService } from './cart.service.js';

type AuthRequest = { user: { sub: number } };

@UseGuards(AuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  findAll(@Req() req: AuthRequest) {
    return this.cartService.findAll(req.user.sub);
  }

  @Post('items')
  add(@Req() req: AuthRequest, @Body() dto: AddItemDto) {
    return this.cartService.add(req.user.sub, dto);
  }

  @Delete('items/:productId')
  remove(
    @Req() req: AuthRequest,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.cartService.remove(req.user.sub, productId);
  }

}