import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import { AuthRepository } from './repositories/auth.repository.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();

    const existingUser = await this.authRepository.findByEmail(email);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });

    try {
      const user = await this.authRepository.create({
        username: dto.username,
        email,
        passwordHash,
      });

      return {
        user,
        accessToken: await this.generateToken(user),
      };
    } catch (error) {
      const dbError = error as {
        code?: string;
        cause?: { code?: string };
      };

      if (dbError.code === '23505' || dbError.cause?.code === '23505') {
        throw new ConflictException('Email or username already exists');
      }

      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.authRepository.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const validPassword = await argon2.verify(user.passwordHash, dto.password);

    if (!validPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      accessToken: await this.generateToken(user),
    };
  }

  private async generateToken(user: { id: string; username: string }) {
    return this.jwtService.signAsync({
      sub: user.id,
      username: user.username,
    });
  }
}
