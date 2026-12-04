import {
  pgTable,
  pgEnum,
  uuid,
  text,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';

import { users } from './users.schema.js';
import { conversations } from './conversations.schema.js';

export const messageType = pgEnum('message_type', ['TEXT', 'GIF', 'IMAGE']);

export const messages = pgTable(
  'messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => conversations.id, {
        onDelete: 'cascade',
      }),

    senderId: uuid('sender_id')
      .notNull()
      .references(() => users.id),

    content: text('content').notNull(),

    type: messageType('type').default('TEXT').notNull(),

    createdAt: timestamp('created_at', { withTimezone: true, precision: 3 })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('messages_conversation_created_idx').on(
      table.conversationId,
      table.createdAt,
      table.id,
    ),
  ],
);
