import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';

import { UsersService } from '../../users/users.service.js';

@Injectable()
export class SocketAuthMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async authenticate(
    socket: Socket,
    next: (error?: Error) => void,
  ): Promise<void> {
    try {
      const token = socket.handshake.auth?.token;

      if (!token || typeof token !== 'string') {
        return next(new Error('Authentication required'));
      }

      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        username: string;
        exp: number;
      }>(token, {
        algorithms: ['HS256'],
      });

      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.data.user = {
        id: user.id,
        username: user.username,
      };

      socket.data.expiresAt = payload.exp * 1000;

      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  }
}
