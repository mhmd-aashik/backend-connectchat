import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.js';
import { ConversationsModule } from '../conversations/conversations.module.js';

import { MessagesController } from './messages.controller.js';
import { MessagesService } from './messages.service.js';
import { MessagesRepository } from './repositories/messages.repository.js';

@Module({
  imports: [DatabaseModule, ConversationsModule],
  controllers: [MessagesController],
  providers: [MessagesService, MessagesRepository],
  exports: [MessagesService],
})
export class MessagesModule {}
