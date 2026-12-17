import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const appointments = pgTable('appointments', {
  id: serial('id').primaryKey(),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  service: text('service').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
