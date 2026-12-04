import { Module } from '@nestjs/common';
import { ConversationsService } from './conversations.service.js';
import { ConversationsController } from './conversations.controller.js';
import { ConversationsRepository } from './repositories/conversations.repository.js';

@Module({
  controllers: [ConversationsController],

  providers: [ConversationsService, ConversationsRepository],

  exports: [ConversationsService, ConversationsRepository],
})
export class ConversationsModule {}
