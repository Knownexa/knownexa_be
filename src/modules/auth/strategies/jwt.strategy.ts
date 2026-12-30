import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { AuthenticatedAdmin } from '../../../common/decorators/current-admin.decorator.js';
import { PrismaService } from '../../../database/prisma/prisma.service.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(ConfigService) configService: ConfigService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: AuthenticatedAdmin): Promise<AuthenticatedAdmin> {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }
    const admin = await this.prisma.adminUser.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true },
    });
    if (!admin) {
      throw new UnauthorizedException('Admin account no longer active');
    }
    return {
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
  }
}
