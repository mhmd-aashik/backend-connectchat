import { pgTable, uuid, timestamp, primaryKey } from 'drizzle-orm/pg-core';

import { users } from './users.schema.js';
import { conversations } from './conversations.schema.js';

export const conversationMembers = pgTable(
  'conversation_members',
  {
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => conversations.id, {
        onDelete: 'cascade',
      }),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, {
        onDelete: 'cascade',
      }),

    joinedAt: timestamp('joined_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.conversationId, table.userId],
    }),
  ],
);
