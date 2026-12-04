import { Inject, Injectable } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';

import { DATABASE } from '../../database/database.module.js';
import type { Database } from '../../database/database.types.js';
import { conversationMembers } from '../../database/schema/conversation-members.schema.js';
import { conversations } from '../../database/schema/conversations.schema.js';
import { users } from '../../database/schema/users.schema.js';

@Injectable()
export class ConversationsRepository {
  constructor(
    @Inject(DATABASE)
    private readonly db: Database,
  ) {}

  async findOrCreatePrivateConversation(userId: string, recipientId: string) {
    return this.db.transaction(async (tx) => {
      const pairKey = [userId, recipientId].sort().join(':');

      // Prevent concurrent duplicate conversations
      await tx.execute(sql`
        SELECT pg_advisory_xact_lock(
          hashtextextended(${pairKey}, 0)
        )
      `);

      const [existing] = await tx
        .select({
          id: conversations.id,
          createdAt: conversations.createdAt,
        })
        .from(conversations)
        .innerJoin(
          conversationMembers,
          eq(conversations.id, conversationMembers.conversationId),
        )
        .groupBy(conversations.id)
        .having(
          sql`
          count(*) = 2
          AND count(*) FILTER (
            WHERE ${conversationMembers.userId}
            IN (${userId}, ${recipientId})
          ) = 2
        `,
        )
        .limit(1);

      if (existing) {
        return existing;
      }

      const [conversation] = await tx
        .insert(conversations)
        .values({})
        .returning();

      await tx.insert(conversationMembers).values([
        {
          conversationId: conversation.id,
          userId,
        },
        {
          conversationId: conversation.id,
          userId: recipientId,
        },
      ]);

      return conversation;
    });
  }

  async findByUserId(userId: string) {
    return this.db
      .select({
        id: conversations.id,
        createdAt: conversations.createdAt,
      })
      .from(conversations)
      .innerJoin(
        conversationMembers,
        eq(conversations.id, conversationMembers.conversationId),
      )
      .where(eq(conversationMembers.userId, userId))
      .orderBy(sql`${conversations.createdAt} DESC`);
  }

  async findMembers(conversationId: string) {
    return this.db
      .select({
        id: users.id,
        username: users.username,
      })
      .from(conversationMembers)
      .innerJoin(users, eq(conversationMembers.userId, users.id))
      .where(eq(conversationMembers.conversationId, conversationId));
  }

  async isMember(conversationId: string, userId: string): Promise<boolean> {
    const [member] = await this.db
      .select({
        userId: conversationMembers.userId,
      })
      .from(conversationMembers)
      .where(
        and(
          eq(conversationMembers.conversationId, conversationId),
          eq(conversationMembers.userId, userId),
        ),
      )
      .limit(1);

    return !!member;
  }
}
