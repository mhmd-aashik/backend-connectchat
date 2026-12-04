import { Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway.js';
import { MessagesModule } from '../messages/messages.module.js';
import { ConversationsModule } from '../conversations/conversations.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule, MessagesModule, ConversationsModule],
  providers: [ChatGateway],
})
export class ChatModule {}
