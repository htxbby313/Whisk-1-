import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const packingItems = pgTable('packing_items', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  itineraryId: text('itinerary_id').notNull(),
  destination: text('destination').notNull(),
  item: text('item').notNull(),
  category: text('category').notNull().default('Essentials'),
  isPacked: boolean('is_packed').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const tripNotes = pgTable('trip_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  itineraryId: text('itinerary_id').notNull(),
  destination: text('destination').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  rating: integer('rating').notNull().default(5),
  createdAt: timestamp('created_at').defaultNow(),
});

export const travelKnowledgeEntries = pgTable(
  'travel_knowledge_entries',
  {
    id: serial('id').primaryKey(),
    canonicalKey: text('canonical_key').notNull().unique(),
    name: text('name').notNull(),
    category: text('category').notNull(), // 'hotel' | 'dining' | 'park_landmark' | 'airline_transit' | 'tour_tip'
    subcategory: text('subcategory').notNull().default('General'),
    destination: text('destination').notNull(),
    region: text('region'),
    country: text('country').notNull().default(''),
    summary: text('summary').notNull(),
    localTip: text('local_tip'),
    priceBand: text('price_band'),
    rating: real('rating'),
    reviewCount: integer('review_count'),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    metadata: jsonb('metadata')
      .$type<Record<string, string | number | boolean | string[]>>()
      .notNull()
      .default({}),
    officialUrl: text('official_url'),
    mapsUrl: text('maps_url'),
    sourceType: text('source_type').notNull().default('auto_learned'), // 'seeded' | 'auto_learned' | 'admin' | 'migrated'
    verificationStatus: text('verification_status').notNull().default('suggested'), // 'suggested' | 'source_checked' | 'editor_reviewed' | 'recheck_needed'
    verifiedBy: text('verified_by'),
    verifiedAt: timestamp('verified_at'),
    discoveryCount: integer('discovery_count').notNull().default(1),
    recallCount: integer('recall_count').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    firstSeenAt: timestamp('first_seen_at').defaultNow().notNull(),
    lastSeenAt: timestamp('last_seen_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_travel_knowledge_category').on(table.category),
    index('idx_travel_knowledge_destination').on(table.destination),
    index('idx_travel_knowledge_verification').on(table.verificationStatus),
    index('idx_travel_knowledge_active').on(table.isActive),
  ]
);

export const knowledgeRecallEvents = pgTable(
  'knowledge_recall_events',
  {
    id: serial('id').primaryKey(),
    destination: text('destination').notNull(),
    nicheFocus: text('niche_focus'),
    matchedCount: integer('matched_count').notNull().default(0),
    categoriesMatched: jsonb('categories_matched').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_knowledge_recall_destination').on(table.destination),
    index('idx_knowledge_recall_created_at').on(table.createdAt),
  ]
);

export const promoCodes = pgTable(
  'promo_codes',
  {
    id: serial('id').primaryKey(),
    code: text('code').notNull().unique(),
    label: text('label').notNull(),
    description: text('description').notNull().default(''),
    grantType: text('grant_type').notNull(), // 'single_trip' | 'explorer' | 'cartographer' | 'lifetime'
    membershipTier: text('membership_tier').notNull().default('Wanderer'), // 'Wanderer' | 'Explorer' | 'Cartographer'
    isLifetime: boolean('is_lifetime').notNull().default(false),
    durationDays: integer('duration_days'), // null for single_trip or lifetime
    maxRedemptions: integer('max_redemptions'), // null = unlimited
    redemptionCount: integer('redemption_count').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    expiresAt: timestamp('expires_at'),
    createdBy: text('created_by'),
    notes: text('notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_promo_codes_grant_type').on(table.grantType),
    index('idx_promo_codes_active').on(table.isActive),
  ]
);

export const promoCodeRedemptions = pgTable(
  'promo_code_redemptions',
  {
    id: serial('id').primaryKey(),
    promoCodeId: integer('promo_code_id')
      .references(() => promoCodes.id, { onDelete: 'cascade' })
      .notNull(),
    code: text('code').notNull(),
    userUid: text('user_uid').notNull(),
    userEmail: text('user_email'),
    userDisplayName: text('user_display_name'),
    grantType: text('grant_type').notNull(),
    membershipTier: text('membership_tier').notNull(),
    isLifetime: boolean('is_lifetime').notNull().default(false),
    itineraryId: text('itinerary_id'),
    accessExpiresAt: timestamp('access_expires_at'),
    redeemedAt: timestamp('redeemed_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_promo_redemption_code_user').on(table.promoCodeId, table.userUid),
    index('idx_promo_redemptions_user_uid').on(table.userUid),
    index('idx_promo_redemptions_promo_id').on(table.promoCodeId),
    index('idx_promo_redemptions_redeemed_at').on(table.redeemedAt),
  ]
);

export const usersRelations = relations(users, ({ many }) => ({
  packingItems: many(packingItems),
  tripNotes: many(tripNotes),
}));

export const packingItemsRelations = relations(packingItems, ({ one }) => ({
  owner: one(users, {
    fields: [packingItems.userId],
    references: [users.id],
  }),
}));

export const tripNotesRelations = relations(tripNotes, ({ one }) => ({
  owner: one(users, {
    fields: [tripNotes.userId],
    references: [users.id],
  }),
}));

export const promoCodesRelations = relations(promoCodes, ({ many }) => ({
  redemptions: many(promoCodeRedemptions),
}));

export const promoCodeRedemptionsRelations = relations(promoCodeRedemptions, ({ one }) => ({
  promoCode: one(promoCodes, {
    fields: [promoCodeRedemptions.promoCodeId],
    references: [promoCodes.id],
  }),
}));

