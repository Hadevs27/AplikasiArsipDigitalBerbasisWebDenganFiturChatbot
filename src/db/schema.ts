import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "PIMPINAN",
  "PETUGAS_ARSIP",
]);
export const userStatusEnum = pgEnum("user_status", ["AKTIF", "NONAKTIF"]);
export const letterStatusEnum = pgEnum("letter_status", [
  "DRAFT",
  "MENUNGGU_APPROVAL",
  "DISETUJUI",
  "REVISI",
  "DIDISPOSISIKAN",
  "TERKIRIM",
]);
export const priorityEnum = pgEnum("priority", ["BIASA", "PENTING", "SEGERA"]);
export const dispositionStatusEnum = pgEnum("disposition_status", [
  "BARU",
  "DALAM_PROSES",
  "SELESAI",
]);

export const letterTypeEnum = pgEnum("letter_type", [
  "SURAT_MASUK",
  "SURAT_KELUAR",
]);

export const aiProviderTypeEnum = pgEnum("ai_provider_type", [
  "gemini",
  "openai",
  "openrouter",
  "groq",
  "deepseek",
  "faq",
  "default",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    role: userRoleEnum("role").default("PETUGAS_ARSIP").notNull(),
    status: userStatusEnum("status").default("AKTIF").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("users_email_unique").on(table.email),
    index("users_role_idx").on(table.role),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: varchar("token", { length: 255 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    ipAddress: varchar("ip_address", { length: 64 }),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("sessions_token_unique").on(table.token),
    index("sessions_user_id_idx").on(table.userId),
  ],
);

export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    accountId: varchar("account_id", { length: 255 }).notNull(),
    providerId: varchar("provider_id", { length: 255 }).notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("accounts_user_id_idx").on(table.userId),
    uniqueIndex("accounts_provider_account_unique").on(
      table.providerId,
      table.accountId,
    ),
  ],
);

export const verifications = pgTable(
  "verifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    identifier: varchar("identifier", { length: 255 }).notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("verifications_identifier_idx").on(table.identifier)],
);

const fileColumns = {
  lampiranUrl: text("lampiran_url"),
  lampiranPublicId: text("lampiran_public_id"),
  lampiranName: varchar("lampiran_name", { length: 255 }),
  lampiranMime: varchar("lampiran_mime", { length: 128 }),
  lampiranSize: integer("lampiran_size"),
};

export const suratMasuk = pgTable(
  "surat_masuk",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    nomorSurat: varchar("nomor_surat", { length: 255 }).notNull(),
    tanggalSurat: date("tanggal_surat", { mode: "string" }).notNull(),
    tanggalDiterima: date("tanggal_diterima", { mode: "string" }).notNull(),
    pengirim: varchar("pengirim", { length: 255 }).notNull(),
    perihal: text("perihal").notNull(),
    kategori: varchar("kategori", { length: 128 }).notNull(),
    prioritas: priorityEnum("prioritas").default("BIASA").notNull(),
    status: letterStatusEnum("status")
      .default("MENUNGGU_APPROVAL")
      .notNull(),
    approvalCode: varchar("approval_code", { length: 24 }).notNull(),
    catatanRevisi: text("catatan_revisi"),
    ...fileColumns,
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    approvedBy: uuid("approved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("surat_masuk_nomor_unique").on(table.nomorSurat),
    uniqueIndex("surat_masuk_approval_code_unique").on(table.approvalCode),
    index("surat_masuk_status_idx").on(table.status),
    index("surat_masuk_tanggal_idx").on(table.tanggalSurat),
    index("surat_masuk_created_by_idx").on(table.createdBy),
  ],
);

export const suratKeluar = pgTable(
  "surat_keluar",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    nomorSurat: varchar("nomor_surat", { length: 255 }).notNull(),
    tanggalSurat: date("tanggal_surat", { mode: "string" }).notNull(),
    tujuan: varchar("tujuan", { length: 255 }).notNull(),
    perihal: text("perihal").notNull(),
    kategori: varchar("kategori", { length: 128 }).notNull(),
    status: letterStatusEnum("status").default("DRAFT").notNull(),
    approvalCode: varchar("approval_code", { length: 24 }).notNull(),
    catatanRevisi: text("catatan_revisi"),
    ...fileColumns,
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    approvedBy: uuid("approved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("surat_keluar_nomor_unique").on(table.nomorSurat),
    uniqueIndex("surat_keluar_approval_code_unique").on(table.approvalCode),
    index("surat_keluar_status_idx").on(table.status),
    index("surat_keluar_tanggal_idx").on(table.tanggalSurat),
    index("surat_keluar_created_by_idx").on(table.createdBy),
  ],
);

export const disposisi = pgTable(
  "disposisi",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    suratMasukId: uuid("surat_masuk_id")
      .notNull()
      .references(() => suratMasuk.id, { onDelete: "cascade" }),
    tujuanBidang: varchar("tujuan_bidang", { length: 255 }).notNull(),
    instruksi: text("instruksi").notNull(),
    tanggal: date("tanggal", { mode: "string" }).notNull(),
    status: dispositionStatusEnum("status").default("BARU").notNull(),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("disposisi_surat_masuk_idx").on(table.suratMasukId),
    index("disposisi_status_idx").on(table.status),
  ],
);

export const chatbotLogs = pgTable(
  "chatbot_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    question: text("question").notNull(),
    answer: text("answer").notNull(),
    model: varchar("model", { length: 128 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("chatbot_logs_user_id_idx").on(table.userId)],
);

export const auditTrails = pgTable(
  "audit_trails",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    aktivitas: text("aktivitas").notNull(),
    modul: varchar("modul", { length: 128 }).notNull(),
    entityType: varchar("entity_type", { length: 128 }),
    entityId: uuid("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    ipAddress: varchar("ip_address", { length: 64 }),
    browser: text("browser"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("audit_trails_user_id_idx").on(table.userId),
    index("audit_trails_created_at_idx").on(table.createdAt),
  ],
);

export const aiProviders = pgTable(
  "ai_providers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    providerName: varchar("provider_name", { length: 128 }).notNull(),
    providerType: varchar("provider_type", { length: 64 }).notNull(),
    apiKey: text("api_key"),
    endpoint: varchar("endpoint", { length: 255 }),
    modelName: varchar("model_name", { length: 128 }),
    isActive: boolean("is_active").default(true).notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  }
);

export const aiLogs = pgTable(
  "ai_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    providerName: varchar("provider_name", { length: 128 }),
    modelName: varchar("model_name", { length: 128 }),
    question: text("question").notNull(),
    answer: text("answer"),
    responseTime: integer("response_time"),
    tokensUsed: integer("tokens_used"),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("ai_logs_user_id_idx").on(table.userId),
    index("ai_logs_created_at_idx").on(table.createdAt),
  ]
);


export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  suratMasuk: many(suratMasuk, { relationName: "suratMasukCreator" }),
  suratKeluar: many(suratKeluar, { relationName: "suratKeluarCreator" }),
  disposisi: many(disposisi),
  chatbotLogs: many(chatbotLogs),
  auditTrails: many(auditTrails),
  aiLogs: many(aiLogs),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const suratMasukRelations = relations(
  suratMasuk,
  ({ one, many }) => ({
    creator: one(users, {
      fields: [suratMasuk.createdBy],
      references: [users.id],
      relationName: "suratMasukCreator",
    }),
    approver: one(users, {
      fields: [suratMasuk.approvedBy],
      references: [users.id],
      relationName: "suratMasukApprover",
    }),
    disposisi: many(disposisi),
  }),
);

export const suratKeluarRelations = relations(suratKeluar, ({ one }) => ({
  creator: one(users, {
    fields: [suratKeluar.createdBy],
    references: [users.id],
    relationName: "suratKeluarCreator",
  }),
  approver: one(users, {
    fields: [suratKeluar.approvedBy],
    references: [users.id],
    relationName: "suratKeluarApprover",
  }),
}));

export const disposisiRelations = relations(disposisi, ({ one }) => ({
  suratMasuk: one(suratMasuk, {
    fields: [disposisi.suratMasukId],
    references: [suratMasuk.id],
  }),
  creator: one(users, {
    fields: [disposisi.createdBy],
    references: [users.id],
  }),
}));

export const aiLogsRelations = relations(aiLogs, ({ one }) => ({
  user: one(users, {
    fields: [aiLogs.userId],
    references: [users.id],
  }),
}));

export const schema = {
  users,
  sessions,
  accounts,
  verifications,
  suratMasuk,
  suratKeluar,
  disposisi,
  chatbotLogs,
  auditTrails,
  aiProviders,
  aiLogs,
  usersRelations,
  sessionsRelations,
  accountsRelations,
  suratMasukRelations,
  suratKeluarRelations,
  disposisiRelations,
  aiLogsRelations,
};

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type SuratMasuk = typeof suratMasuk.$inferSelect;
export type SuratKeluar = typeof suratKeluar.$inferSelect;
