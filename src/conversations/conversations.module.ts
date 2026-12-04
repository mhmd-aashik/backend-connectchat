import { Module } from '@nestjs/common';
import { ConversationsService } from './conversations.service.js';
import { ConversationsController } from './conversations.controller.js';
import { ConversationsRepository } from './repositories/conversations.repository.js';
import { DatabaseModule } from '../database/database.module.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  imports: [DatabaseModule, UsersModule],

  controllers: [ConversationsController],

  providers: [ConversationsService, ConversationsRepository],

  exports: [ConversationsService, ConversationsRepository],
})
export class ConversationsModule {}
