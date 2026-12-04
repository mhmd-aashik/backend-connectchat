import { Injectable } from '@nestjs/common';

import { UsersRepository } from './repositories/users.repository.js';
import { users } from '../database/schema/users.schema.js';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findByEmail(email: string) {
    return this.usersRepository.findByEmail(email.toLowerCase());
  }

  async findById(id: string) {
    return this.usersRepository.findById(id);
  }

  async create(data: typeof users.$inferInsert) {
    return this.usersRepository.create({
      ...data,
      email: data.email.toLowerCase(),
    });
  }

  async findAll(currentUserId: string) {
    return this.usersRepository.findAll(currentUserId);
  }
}
