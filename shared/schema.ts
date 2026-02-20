import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  company: text("company"),
  phone: text("phone").notNull(),
  email: text("email"),
  location: text("location"),
  startDate: text("start_date"),
  duration: text("duration"),
  unitsNeeded: integer("units_needed"),
  leaseOrPurchase: text("lease_or_purchase"),
  needGenerator: text("need_generator"),
  notes: text("notes"),
  source: text("source").default("slide-site"),
  page: text("page"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const catalogTokens = pgTable("catalog_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token: text("token").notNull().unique(),
  leadId: varchar("lead_id").references(() => leads.id),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
  source: true,
  page: true,
});

export const leadFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  company: z.string().optional(),
  phone: z.string().min(7, "Valid phone number required"),
  email: z.string().email("Valid email required").optional().or(z.literal("")),
  location: z.string().optional(),
  startDate: z.string().optional(),
  duration: z.string().optional(),
  unitsNeeded: z.coerce.number().min(1).max(50).optional().or(z.literal("").transform(() => undefined)),
  leaseOrPurchase: z.string().optional(),
  needGenerator: z.string().optional(),
  notes: z.string().optional(),
});

export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;
export type CatalogToken = typeof catalogTokens.$inferSelect;
export type LeadFormData = z.infer<typeof leadFormSchema>;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
