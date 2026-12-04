import { Injectable } from '@nestjs/common';

import { UsersRepository } from '../../users/repositories/users.repository.js';

@Injectable()
export class AuthRepository {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findByEmail(email: string) {
    return this.usersRepository.findByEmail(email.toLowerCase());
  }

  async create(data: {
    username: string;
    email: string;
    passwordHash: string;
  }) {
    return this.usersRepository.create(data);
  }
}
