import { leads, catalogTokens, type Lead, type CatalogToken } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";

const CONTENT_PATH = path.resolve("data/content.json");

export interface IStorage {
  createLead(data: Partial<Lead>): Promise<Lead>;
  getLeads(): Promise<Lead[]>;
  createCatalogToken(leadId: string): Promise<string>;
  validateCatalogToken(token: string): Promise<boolean>;
  getContent(): any;
  saveContent(data: any): void;
}

export class DatabaseStorage implements IStorage {
  async createLead(data: Partial<Lead>): Promise<Lead> {
    const [lead] = await db.insert(leads).values({
      name: data.name || "",
      company: data.company || null,
      phone: data.phone || "",
      email: data.email || null,
      location: data.location || null,
      startDate: data.startDate || null,
      duration: data.duration || null,
      unitsNeeded: data.unitsNeeded || null,
      leaseOrPurchase: data.leaseOrPurchase || null,
      needGenerator: data.needGenerator || null,
      notes: data.notes || null,
      source: data.source || "slide-site",
      page: data.page || null,
    }).returning();
    return lead;
  }

  async getLeads(): Promise<Lead[]> {
    return db.select().from(leads).orderBy(leads.createdAt);
  }

  async createCatalogToken(leadId: string): Promise<string> {
    const token = randomUUID();
    await db.insert(catalogTokens).values({ token, leadId });
    return token;
  }

  async validateCatalogToken(token: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(catalogTokens)
      .where(eq(catalogTokens.token, token));

    if (!result) return false;
    return true;
  }

  getContent(): any {
    try {
      const raw = fs.readFileSync(CONTENT_PATH, "utf-8");
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  saveContent(data: any): void {
    fs.writeFileSync(CONTENT_PATH, JSON.stringify(data, null, 2));
  }
}

export const storage = new DatabaseStorage();
