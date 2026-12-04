import { Injectable, BadRequestException } from '@nestjs/common';

import { MessagesRepository } from './repositories/messages.repository.js';
import { ConversationsService } from '../conversations/conversations.service.js';

import { SendMessageDto } from './dto/send-message.dto.js';
import { GetMessagesDto } from './dto/get-messages.dto.js';

@Injectable()
export class MessagesService {
  constructor(
    private readonly repository: MessagesRepository,
    private readonly conversationsService: ConversationsService,
  ) {}

  async sendMessage(userId: string, dto: SendMessageDto) {
    // 1. Verify conversation membership
    await this.conversationsService.ensureMembership(
      dto.conversationId,
      userId,
    );

    // 2. Normalize message
    const content = dto.content.trim();
    const type = dto.type ?? 'TEXT';

    // 3. Validate content
    if (!content) {
      throw new BadRequestException('Message cannot be empty');
    }

    // 4. Validate media URLs
    if (type === 'GIF' || type === 'IMAGE') {
      this.validateMediaUrl(content);
    }

    // 5. Persist message
    return this.repository.create({
      conversationId: dto.conversationId,
      senderId: userId,
      content,
      type,
    });
  }

  async findAll(userId: string, conversationId: string, dto: GetMessagesDto) {
    // 1. Verify membership
    await this.conversationsService.ensureMembership(conversationId, userId);

    const limit = dto.limit ?? 20;

    // 2. Resolve cursor
    let cursor: { id: string; createdAt: Date } | undefined;

    if (dto.cursor) {
      const message = await this.repository.findById(dto.cursor);

      if (!message || message.conversationId !== conversationId) {
        throw new BadRequestException('Invalid pagination cursor');
      }

      cursor = {
        id: message.id,
        createdAt: message.createdAt,
      };
    }

    // 3. Fetch one extra message
    const messages = await this.repository.findByConversationId(
      conversationId,
      limit + 1,
      cursor,
    );

    // 4. Determine whether more messages exist
    const hasMore = messages.length > limit;

    const data = messages.slice(0, limit);

    // 5. Generate next cursor
    const nextCursor = hasMore ? data[data.length - 1].id : null;

    return {
      data,
      pagination: {
        limit,
        hasMore,
        nextCursor,
      },
    };
  }

  async findLatestMessage(userId: string, conversationId: string) {
    await this.conversationsService.ensureMembership(conversationId, userId);

    return (await this.repository.findLatestMessage(conversationId)) ?? null;
  }

  private validateMediaUrl(content: string): void {
    let url: URL;

    try {
      url = new URL(content);
    } catch {
      throw new BadRequestException('Invalid media URL');
    }

    if (url.protocol !== 'https:' || url.username || url.password) {
      throw new BadRequestException(
        'Media URL must use HTTPS without credentials',
      );
    }
  }
}
