import { Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";
import { InvalidProviderException } from "@nestjs/core/errors/exceptions/invalid-provider.exception.js";

@Module({
    providers: [PrismaService],
    exports: [PrismaService],
})
export class PrismaModule {}