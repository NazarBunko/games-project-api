import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from 'argon2';
import { Response, Request } from 'express';
import { User } from '@prisma/client';
import { RegisterDto } from './dto/register.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginDto } from './dto/login.dto.';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(res: Response, dto: RegisterDto) {
    const existUser = await this.prisma.client.user.findUnique({
      where: { email: dto.email },
    });

    if (existUser) throw new ConflictException('Email already exists');

    const user = await this.prisma.client.user.create({
      data: {
        username: dto.username,
        email: dto.email,
        password: await hash(dto.password),
      },
    });

    return this.generateResponse(res, user);
  }

  async login(res: Response, dto: LoginDto) {
    const user = await this.prisma.client.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) throw new UnauthorizedException('Invalid email or password');

    const isValid = await verify(user.password, dto.password);
    if (!isValid) throw new UnauthorizedException('Invalid email or password');

    return this.generateResponse(res, user);
  }

  async logout(res: Response) {
    res.clearCookie('refreshToken');
    return { message: 'Logged out successfully' };
  }

  async refresh(req: Request, res: Response) {
    const refreshToken = req.cookies['refreshToken'];
    if (!refreshToken)
      throw new UnauthorizedException('Refresh token not found');

    try {
      const payload = await this.jwtService.verifyAsync(refreshToken);
      const user = await this.prisma.client.user.findUnique({
        where: { id: payload.id },
      });

      if (!user) throw new UnauthorizedException('User not found');

      return this.generateResponse(res, user);
    } catch (e) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private generateResponse(res: Response, user: User) {
    const tokens = this.issueTokens(user.id, user.email, user.role ?? 'User');

    this.setRefreshTokenCookie(res, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    };
  }

  private issueTokens(userId: string, email: string, role: string) {
    const data = { id: userId, email, role };

    const accessToken = this.jwtService.sign(data, {
      expiresIn: '1h',
    });

    const refreshToken = this.jwtService.sign(data, {
      expiresIn: '7d',
    });

    return { accessToken, refreshToken };
  }

  private setRefreshTokenCookie(res: Response, token: string) {
    const isProd = this.configService.get('NODE_ENV') === 'production';

    res.cookie('refreshToken', token, {
      httpOnly: true,
      domain: this.configService.get('COOKIE_DOMAIN') || 'localhost',
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      secure: isProd,
      sameSite: 'lax',
    });
  }
}
