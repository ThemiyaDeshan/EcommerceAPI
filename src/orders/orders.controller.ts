import { Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { OrdersService } from './orders.service.js';

type AuthRequest = { user: { sub: number } };

@UseGuards(AuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  checkout(@Req() req: AuthRequest) {
    return this.ordersService.checkout(req.user.sub);
  }

  @Get()
  findAll(@Req() req: AuthRequest) {
    return this.ordersService.findAll(req.user.sub);
  }
}