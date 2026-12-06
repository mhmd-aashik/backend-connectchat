import { Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway.js';
import { MessagesModule } from '../messages/messages.module.js';
import { ConversationsModule } from '../conversations/conversations.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { UsersModule } from '../users/users.module.js';
import { SocketAuthMiddleware } from './middleware/socket-auth.middleware.js';

@Module({
  imports: [AuthModule, UsersModule, MessagesModule, ConversationsModule],

  providers: [ChatGateway, SocketAuthMiddleware],
})
export class ChatModule {}
