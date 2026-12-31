import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  checkout(userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const cart = await tx.cartItem.findMany({
        where: { userId },
        include: { product: true },
        orderBy: { productId: 'asc' },
      });
      if (cart.length === 0) throw new BadRequestException('Cart is empty');

      for (const item of cart) {
        const updated = await tx.product.updateMany({
        where: { id: item.productId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new ConflictException(`Not enough stock for ${item.product.name}`);
        }
      }

      const removed = await tx.cartItem.deleteMany({
        where: { id: { in: cart.map((i) => i.id) } },
      });
      if (removed.count !== cart.length) {
        throw new ConflictException('Cart changed, try again');
      }

      const total = cart.reduce(
        (sum, i) => sum.add(i.product.price.mul(i.quantity)),
        new Prisma.Decimal(0),
      );

      return tx.order.create({
        data: {
          userId,
          total,
          items: {
            create: cart.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              price: i.product.price,
            })),
          },
        },
        include: { items: true },
      });
    });
  }

  findAll(userId: number) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: true },
    });
  }
}