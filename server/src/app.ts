import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { PropertyRepository } from "./repository.js";
import { ListQuerySchema } from "./schema.js";

const here = path.dirname(fileURLToPath(import.meta.url));

export interface AppOptions {
  dataFile?: string;
  imagesDir?: string;
  webDist?: string;
}

export function createApp(opts: AppOptions = {}) {
  const dataFile = opts.dataFile ?? path.resolve(here, "../data/properties.json");
  const imagesDir = opts.imagesDir ?? path.resolve(here, "../public/images");
  const webDist = opts.webDist ?? path.resolve(here, "../../web/dist");

  const repo = new PropertyRepository(dataFile);
  const app = express();
  app.disable("x-powered-by");
  app.use(cors());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/stats", (_req, res) => {
    res.json(repo.stats());
  });

  app.get("/api/properties", (req, res) => {
    const query = ListQuerySchema.parse(req.query);
    res.json(repo.list(query));
  });

  app.get("/api/properties/:slug", (req, res) => {
    const property = repo.get(req.params.slug);
    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }
    res.json(property);
  });

  app.use("/images", express.static(imagesDir, { maxAge: "1h" }));

  if (existsSync(webDist)) {
    app.use(express.static(webDist));
  }

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ZodError) {
      res.status(400).json({ error: "Invalid query", details: err.flatten().fieldErrors });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  };
  app.use(onError);

  return app;
}
