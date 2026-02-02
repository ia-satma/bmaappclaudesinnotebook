import { pgTable, text, timestamp, boolean, integer, jsonb, uuid, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================
// ENUMS
// ============================================

export const userRoleEnum = pgEnum('user_role', ['attendee', 'speaker', 'sponsor', 'organizer', 'vip', 'student']);
export const membershipTypeEnum = pgEnum('membership_type', ['socio_bma', 'no_socio', 'estudiante', 'vip']);
export const sessionTypeEnum = pgEnum('session_type', ['keynote', 'panel', 'workshop', 'networking', 'break']);
export const matchStatusEnum = pgEnum('match_status', ['pending', 'matched', 'rejected', 'expired']);

// ============================================
// USUARIOS
// ============================================

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  fullName: text('full_name'),
  photoUrl: text('photo_url'),
  linkedinUrl: text('linkedin_url'),
  bio: text('bio'),
  company: text('company'),
  position: text('position'),
  specialties: jsonb('specialties').$type<string[]>().default([]),
  role: userRoleEnum('role').default('attendee'),
  membershipType: membershipTypeEnum('membership_type').default('no_socio'),
  profileCompleteness: integer('profile_completeness').default(0),
  isOnboardingComplete: boolean('is_onboarding_complete').default(false),

  // Networking preferences
  networkingEnabled: boolean('networking_enabled').default(true),
  lookingFor: jsonb('looking_for').$type<string[]>().default([]),

  // Metadata
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  lastActiveAt: timestamp('last_active_at'),
});

// ============================================
// MAGIC LINKS (Autenticación sin contraseña)
// ============================================

export const magicLinks = pgTable('magic_links', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull(),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// SESIONES DEL CONGRESO
// ============================================

export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  speakers: jsonb('speakers').$type<string[]>().default([]),
  type: sessionTypeEnum('type').default('panel'),
  room: text('room'),

  // Timing
  startsAt: timestamp('starts_at').notNull(),
  endsAt: timestamp('ends_at').notNull(),

  // Capacidad y restricciones
  maxCapacity: integer('max_capacity'),
  currentAttendees: integer('current_attendees').default(0),
  isVipOnly: boolean('is_vip_only').default(false),
  isSocioBmaOnly: boolean('is_socio_bma_only').default(false),

  // Engagement
  hasLivePolling: boolean('has_live_polling').default(false),
  hasQAndA: boolean('has_q_and_a').default(false),
  streamingUrl: text('streaming_url'),
  recordingUrl: text('recording_url'),

  // Metadata
  tags: jsonb('tags').$type<string[]>().default([]),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ============================================
// AGENDA PERSONAL DEL USUARIO
// ============================================

export const userSchedule = pgTable('user_schedule', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  sessionId: uuid('session_id').notNull().references(() => sessions.id, { onDelete: 'cascade' }),

  // Estado
  isConfirmed: boolean('is_confirmed').default(true),
  attendedAt: timestamp('attended_at'),
  rating: integer('rating'),
  notes: text('notes'),

  // Sincronización con calendario externo
  externalCalendarId: text('external_calendar_id'),
  syncedAt: timestamp('synced_at'),

  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// NETWORKING - MATCHES (Business Tinder)
// ============================================

export const networkingLikes = pgTable('networking_likes', {
  id: uuid('id').defaultRandom().primaryKey(),
  fromUserId: uuid('from_user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  toUserId: uuid('to_user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const networkingMatches = pgTable('networking_matches', {
  id: uuid('id').defaultRandom().primaryKey(),
  userAId: uuid('user_a_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  userBId: uuid('user_b_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: matchStatusEnum('status').default('matched'),

  // Reunión programada
  scheduledMeetingAt: timestamp('scheduled_meeting_at'),
  meetingLocation: text('meeting_location'),

  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// CHAT (Mensajería entre matches)
// ============================================

export const chatMessages = pgTable('chat_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  matchId: uuid('match_id').notNull().references(() => networkingMatches.id, { onDelete: 'cascade' }),
  senderId: uuid('sender_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  isRead: boolean('is_read').default(false),
  readAt: timestamp('read_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// ENCUESTAS EN VIVO
// ============================================

export const livePolls = pgTable('live_polls', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: uuid('session_id').notNull().references(() => sessions.id, { onDelete: 'cascade' }),
  question: text('question').notNull(),
  options: jsonb('options').$type<string[]>().notNull(),
  isActive: boolean('is_active').default(false),
  closesAt: timestamp('closes_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const pollVotes = pgTable('poll_votes', {
  id: uuid('id').defaultRandom().primaryKey(),
  pollId: uuid('poll_id').notNull().references(() => livePolls.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  optionIndex: integer('option_index').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// PATROCINADORES
// ============================================

export const sponsors = pgTable('sponsors', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  logoUrl: text('logo_url'),
  websiteUrl: text('website_url'),
  tier: text('tier').notNull(), // platinum, gold, silver, bronze
  boothLocation: text('booth_location'),

  // Analytics
  profileViews: integer('profile_views').default(0),
  bannerClicks: integer('banner_clicks').default(0),

  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// NOTIFICACIONES
// ============================================

export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),

  // Segmentación (si userId es null, se usa targetGroups)
  targetGroups: jsonb('target_groups').$type<string[]>(),

  title: text('title').notNull(),
  body: text('body').notNull(),
  type: text('type').default('info'), // info, alert, reminder, match
  actionUrl: text('action_url'),

  isRead: boolean('is_read').default(false),
  readAt: timestamp('read_at'),
  sentAt: timestamp('sent_at'),
  scheduledFor: timestamp('scheduled_for'),

  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// ENGAGEMENT ANALYTICS
// ============================================

export const engagementEvents = pgTable('engagement_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  eventType: text('event_type').notNull(), // session_attended, poll_answered, network_match, sponsor_visit
  metadata: jsonb('metadata'),
  points: integer('points').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// RELACIONES
// ============================================

export const usersRelations = relations(users, ({ many }) => ({
  schedule: many(userSchedule),
  sentLikes: many(networkingLikes, { relationName: 'sentLikes' }),
  receivedLikes: many(networkingLikes, { relationName: 'receivedLikes' }),
  messages: many(chatMessages),
  pollVotes: many(pollVotes),
  notifications: many(notifications),
  engagementEvents: many(engagementEvents),
}));

export const sessionsRelations = relations(sessions, ({ many }) => ({
  attendees: many(userSchedule),
  polls: many(livePolls),
}));

export const userScheduleRelations = relations(userSchedule, ({ one }) => ({
  user: one(users, { fields: [userSchedule.userId], references: [users.id] }),
  session: one(sessions, { fields: [userSchedule.sessionId], references: [sessions.id] }),
}));

export const networkingMatchesRelations = relations(networkingMatches, ({ one, many }) => ({
  userA: one(users, { fields: [networkingMatches.userAId], references: [users.id] }),
  userB: one(users, { fields: [networkingMatches.userBId], references: [users.id] }),
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  match: one(networkingMatches, { fields: [chatMessages.matchId], references: [networkingMatches.id] }),
  sender: one(users, { fields: [chatMessages.senderId], references: [users.id] }),
}));
