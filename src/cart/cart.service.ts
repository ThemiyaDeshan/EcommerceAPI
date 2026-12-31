import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AddItemDto } from './add-item.dto.js';

@Injectable()
export class CartService {
    constructor(private readonly prisma: PrismaService) {}

    findAll(userId: number) {
        return this.prisma.cartItem.findMany({
            where: {userId},
            include: {product: true},
        });
    }

    async add(userId: number, { productId, quantity }: AddItemDto) {
        const product = await this.prisma.product.findUnique({ where: { id: productId } });
        if (!product) throw new NotFoundException('Product not found');

        const existing = await this.prisma.cartItem.findUnique({
            where: { userId_productId: { userId, productId } },
        });
        const newQuantity = (existing?.quantity ?? 0) + quantity;

        if (newQuantity > product.stock) {
            throw new ConflictException(`Only ${product.stock} in stock`);
        }

        return this.prisma.cartItem.upsert({
            where: { userId_productId: { userId, productId } },
            create: { userId, productId, quantity },
        update: { quantity: { increment: quantity } },
        });
    }

    async remove(userId: number, productId: number) {
        const result = await this.prisma.cartItem.deleteMany({
            where: {userId, productId},
        });
        if (result.count === 0) throw new NotFoundException('Item not in the Cart');
        return {message: 'Item removed'};
    }

}
