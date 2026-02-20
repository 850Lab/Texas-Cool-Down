import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import path from "path";
import fs from "fs";
import session from "express-session";
import MemoryStore from "memorystore";

const UPLOADS_DIR = path.resolve("uploads");
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
    },
  }),
  limits: { fileSize: 20 * 1024 * 1024 },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const MemStore = MemoryStore(session);
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "texas-cool-down-secret",
      resave: false,
      saveUninitialized: false,
      store: new MemStore({ checkPeriod: 86400000 }),
      cookie: { maxAge: 86400000 },
    })
  );

  app.use("/uploads", (req, res, next) => {
    const filePath = path.join(UPLOADS_DIR, path.basename(req.path));
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
    } else {
      res.status(404).send("Not found");
    }
  });

  app.get("/api/content", (_req, res) => {
    const content = storage.getContent();
    res.json(content);
  });

  app.post("/api/leads", async (req, res) => {
    try {
      const { name, company, phone, email, location, startDate, duration, unitsNeeded, leaseOrPurchase, needGenerator, notes, page } = req.body;

      const lead = await storage.createLead({
        name, company, phone, email, location, startDate, duration,
        unitsNeeded: unitsNeeded ? parseInt(unitsNeeded) : null,
        leaseOrPurchase, needGenerator, notes,
        source: "slide-site",
        page: page || "home",
      });

      const catalogToken = await storage.createCatalogToken(lead.id);

      const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              timestamp: new Date().toISOString(),
              source: "slide-site",
              page: page || "home",
              name, company, phone, email, location, startDate,
              duration, unitsNeeded, leaseOrPurchase, needGenerator, notes,
            }),
          });
        } catch (e) {
          console.error("Webhook failed:", e);
        }
      }

      res.json({ success: true, leadId: lead.id, catalogToken });
    } catch (error) {
      console.error("Lead creation error:", error);
      res.status(500).json({ error: "Failed to save lead" });
    }
  });

  app.get("/api/catalog/validate", async (req, res) => {
    const token = req.query.token as string;
    if (!token) return res.json({ valid: false });

    const valid = await storage.validateCatalogToken(token);
    if (!valid) return res.json({ valid: false });

    const content = storage.getContent();
    const catalogUrl = content.catalogFile || null;
    res.json({ valid: true, catalogUrl });
  });

  const requireAdmin = (req: any, res: any, next: any) => {
    if (req.session?.admin) return next();
    res.status(401).json({ error: "Unauthorized" });
  };

  app.get("/api/admin/session", (req: any, res) => {
    res.json({ loggedIn: !!req.session?.admin });
  });

  app.post("/api/admin/login", (req: any, res) => {
    const { username, password } = req.body;
    const adminUser = process.env.ADMIN_USERNAME || "admin";
    const adminPass = process.env.ADMIN_PASSWORD || "admin";

    if (username === adminUser && password === adminPass) {
      req.session.admin = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/admin/logout", (req: any, res) => {
    req.session.admin = false;
    res.json({ success: true });
  });

  app.get("/api/admin/leads", requireAdmin, async (_req, res) => {
    const allLeads = await storage.getLeads();
    res.json(allLeads);
  });

  app.put("/api/admin/content", requireAdmin, (req, res) => {
    try {
      storage.saveContent(req.body);
      res.json({ success: true });
    } catch {
      res.status(500).json({ error: "Failed to save" });
    }
  });

  app.post("/api/admin/upload", requireAdmin, upload.single("file"), (req: any, res) => {
    if (!req.file) return res.status(400).json({ error: "No file" });
    const filePath = `/uploads/${req.file.filename}`;
    res.json({ path: filePath });
  });

  return httpServer;
}
