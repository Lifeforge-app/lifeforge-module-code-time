import { type RelationsBuilder } from 'drizzle-orm'
import {
  bigint,
  date,
  integer,
  jsonb,
  timestamp,
  uuid,
  varchar
} from 'drizzle-orm/pg-core'

import { createModuleTable } from '@lifeforge/drizzle'

const pgTable = createModuleTable()

export type CodeTimeBreakdown = Record<string, number>

export const dailyEntries = pgTable('daily_entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  date: date('date').notNull(),
  relative_files: jsonb('relative_files')
    .$type<CodeTimeBreakdown>()
    .notNull()
    .default({}),
  projects: jsonb('projects')
    .$type<CodeTimeBreakdown>()
    .notNull()
    .default({}),
  languages: jsonb('languages')
    .$type<CodeTimeBreakdown>()
    .notNull()
    .default({}),
  hourly: jsonb('hourly').$type<CodeTimeBreakdown>().notNull().default({}),
  total_minutes: integer('total_minutes').notNull().default(0),
  last_timestamp: bigint('last_timestamp', { mode: 'number' })
    .notNull()
    .default(0),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const codeTimeSettings = pgTable('settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  ingest_token_hash: varchar('ingest_token_hash', { length: 64 })
    .notNull()
    .default(''),
  ingest_token_last4: varchar('ingest_token_last4', { length: 8 })
    .notNull()
    .default(''),
  ingest_token_created: timestamp('ingest_token_created', { mode: 'date' }),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const tables = {
  daily_entries: dailyEntries,
  settings: codeTimeSettings
}

export const relations = (_r: RelationsBuilder<typeof tables>) => ({})
