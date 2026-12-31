import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './create-product.dto.js';
import { UpdateProductDto } from './update-product.dto.js';
import { QueryProductsDto } from './query-products.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProductDto) {
    return this.prisma.product.create({ data: dto });
  }

  async findAll({ page, limit, search }: QueryProductsDto) {
  const where = search
    ? { name: { contains: search, mode: 'insensitive' as const } }
    : {};

  const [data, total] = await this.prisma.$transaction([
    this.prisma.product.findMany({
      where,
      orderBy: { id: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    this.prisma.product.count({ where }),
  ]);

  return { data, total, page, limit };
}

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: number, dto: UpdateProductDto) {
    await this.findOne(id);
    return this.prisma.product.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);

    const ordered = await this.prisma.orderItem.count({
      where: { productId: id },
    });
    if (ordered > 0) {
      throw new ConflictException('Product has orders and cannot be deleted');
    }

    return this.prisma.product.delete({ where: { id } });
  }
  
}