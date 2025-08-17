import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { SignInDto } from './dto/signin.dto';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { HashingServiceProtocol } from './hash/hashing.service';
import jwtConfig from './config/jwt.config';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hashingService: HashingServiceProtocol,

    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
    private readonly jwtService: JwtService,
  ) {}

  async authenticate(signInDto: SignInDto) {
    const email = signInDto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, role: true, password: true },
    });

    const invalidCreds = () =>
      new UnauthorizedException('E-mail ou senha incorretos');

    if (!user) throw invalidCreds();

    const passwordIsValid = await this.hashingService.compare(
      signInDto.password,
      user.password,
    );
    if (!passwordIsValid) throw invalidCreds();

    const token = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      {
        secret: this.jwtConfiguration.secret,
        expiresIn: '10d',
      },
    );

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      token: token,
    };
  }
}
