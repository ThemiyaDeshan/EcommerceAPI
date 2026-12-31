import { ConflictException ,Injectable, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDTO } from './register.dto.js';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './login.dto.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwt: JwtService
    ) {}

    async register(dto: RegisterDTO) {
        const password = await argon2.hash(dto.password);
        try {
            return await this.prisma.user.create({
                data: { email: dto.email.toLowerCase(), password },
                select: { id: true, email: true, role: true },
            });
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new ConflictException('Email Already Registered');
            }
            throw e;
        }
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: {email: dto.email.toLowerCase() },
        });
        if (!user || !(await argon2.verify(user.password, dto.password))) {
            throw new UnauthorizedException('Invalid Email or Password');
        }
        const accessToken = await this.jwt.signAsync({
            sub: user.id,
            role: user.role,
        });
        return { accessToken };
    }

}
