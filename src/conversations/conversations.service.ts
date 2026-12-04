import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { ConversationsRepository } from './repositories/conversations.repository.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class ConversationsService {
  constructor(
    private readonly repository: ConversationsRepository,
    private readonly usersService: UsersService,
  ) {}

  async createPrivateConversation(userId: string, recipientId: string) {
    recipientId = recipientId.toLowerCase();

    if (userId === recipientId) {
      throw new BadRequestException(
        'You cannot create a conversation with yourself',
      );
    }

    const recipient = await this.usersService.findById(recipientId);

    if (!recipient) {
      throw new NotFoundException('Recipient not found');
    }

    const conversation = await this.repository.findOrCreatePrivateConversation(
      userId,
      recipientId,
    );

    const members = await this.repository.findMembers(conversation.id);

    return {
      ...conversation,
      members,
    };
  }

  async findAll(userId: string) {
    const conversations = await this.repository.findByUserId(userId);

    return Promise.all(
      conversations.map(async (conversation) => ({
        ...conversation,
        members: await this.repository.findMembers(conversation.id),
      })),
    );
  }

  async ensureMembership(
    conversationId: string,
    userId: string,
  ): Promise<void> {
    const isMember = await this.repository.isMember(conversationId, userId);

    if (!isMember) {
      throw new ForbiddenException('You are not a member of this conversation');
    }
  }

  async findMembers(conversationId: string, userId: string) {
    await this.ensureMembership(conversationId, userId);

    return this.repository.findMembers(conversationId);
  }
}
