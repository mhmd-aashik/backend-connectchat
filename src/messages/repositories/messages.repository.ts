import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, lt, or } from 'drizzle-orm';

import { DATABASE } from '../../database/database.module.js';
import type { Database } from '../../database/database.types.js';
import { messages } from '../../database/schema/messages.schema.js';
import { users } from '../../database/schema/users.schema.js';

export type MessageType = 'TEXT' | 'GIF' | 'IMAGE';

@Injectable()
export class MessagesRepository {
  constructor(
    @Inject(DATABASE)
    private readonly db: Database,
  ) {}

  async create(data: {
    conversationId: string;
    senderId: string;
    content: string;
    type: MessageType;
  }) {
    const [message] = await this.db.insert(messages).values(data).returning();

    return message;
  }

  async findById(id: string) {
    const [message] = await this.db
      .select()
      .from(messages)
      .where(eq(messages.id, id))
      .limit(1);

    return message;
  }

  async findByConversationId(
    conversationId: string,
    limit = 20,
    cursor?: {
      id: string;
      createdAt: Date;
    },
  ) {
    return this.db
      .select({
        id: messages.id,
        conversationId: messages.conversationId,
        senderId: messages.senderId,
        senderUsername: users.username,
        content: messages.content,
        type: messages.type,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .where(
        and(
          eq(messages.conversationId, conversationId),

          cursor
            ? or(
                lt(messages.createdAt, cursor.createdAt),
                and(
                  eq(messages.createdAt, cursor.createdAt),
                  lt(messages.id, cursor.id),
                ),
              )
            : undefined,
        ),
      )
      .orderBy(desc(messages.createdAt), desc(messages.id))
      .limit(limit);
  }

  async findLatestMessage(conversationId: string) {
    const [message] = await this.db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(desc(messages.createdAt), desc(messages.id))
      .limit(1);

    return message;
  }
}
