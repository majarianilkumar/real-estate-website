import type { Filters, Property, PropertySummary, Stats } from "./types";

const DEMO = import.meta.env.VITE_DEMO === "1";
const API = (import.meta.env.VITE_API_URL as string | undefined) ?? "";
const BASE = import.meta.env.BASE_URL;

/** Image paths in the data are relative ("images/..."); resolve them against the app base. */
export const assetUrl = (path: string) => BASE + path;

// ---- Demo mode: no API, everything is computed from a static JSON file -------------------------
let demoCache: Promise<Property[]> | null = null;
const loadDemo = () =>
  (demoCache ??= fetch(`${BASE}data/properties.json`).then((r) => {
    if (!r.ok) throw new Error("Could not load demo data");
    return r.json() as Promise<Property[]>;
  }));

function summarize(p: Property): PropertySummary {
  const latest = [...p.photos].sort((a, b) => a.date.localeCompare(b.date)).at(-1)!;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    type: p.type,
    location: p.location,
    status: p.status,
    progress: p.progress,
    estimatedCompletion: p.estimatedCompletion,
    lastUpdated: latest.date,
    coverUrl: latest.url,
    renderUrl: p.renders[0].url,
    currency: p.costs.currency,
    budget: p.costs.budget,
    spent: p.costs.spent,
    priceFrom: p.sales.priceFrom,
    units: p.sales.units,
    reserved: p.sales.reserved,
  };
}

function demoList(all: Property[], f: Filters): PropertySummary[] {
  const q = f.q.toLowerCase();
  const sorters = {
    progress: (a: PropertySummary, b: PropertySummary) => b.progress - a.progress,
    eta: (a: PropertySummary, b: PropertySummary) => a.estimatedCompletion.localeCompare(b.estimatedCompletion),
    budget: (a: PropertySummary, b: PropertySummary) => b.budget - a.budget,
    name: (a: PropertySummary, b: PropertySummary) => a.name.localeCompare(b.name),
  };
  return all
    .filter((p) => !f.status || p.status === f.status)
    .filter((p) => !f.type || p.type === f.type)
    .filter(
      (p) => !q || [p.name, p.location.city, p.location.region, p.developer].some((s) => s.toLowerCase().includes(q)),
    )
    .map(summarize)
    .sort(sorters[f.sort]);
}

function demoStats(all: Property[]): Stats {
  const statuses: Record<string, number> = {};
  for (const p of all) statuses[p.status] = (statuses[p.status] ?? 0) + 1;
  return {
    projects: all.length,
    averageProgress: Math.round(all.reduce((s, p) => s + p.progress, 0) / all.length),
    totalBudget: all.reduce((s, p) => s + p.costs.budget, 0),
    totalSpent: all.reduce((s, p) => s + p.costs.spent, 0),
    currency: all[0]?.costs.currency ?? "EUR",
    statuses,
    types: [...new Set(all.map((p) => p.type))].sort(),
  };
}

// ---- Live mode: talks to the Express API ------------------------------------------------------
async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(API + path);
  if (res.status === 404) throw new NotFoundError();
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

export class NotFoundError extends Error {
  constructor() {
    super("Not found");
  }
}

export async function getProperties(f: Filters): Promise<PropertySummary[]> {
  if (DEMO) return demoList(await loadDemo(), f);
  const params = new URLSearchParams({ sort: f.sort });
  if (f.q) params.set("q", f.q);
  if (f.status) params.set("status", f.status);
  if (f.type) params.set("type", f.type);
  return getJson(`/api/properties?${params}`);
}

export async function getProperty(slug: string): Promise<Property> {
  if (DEMO) {
    const found = (await loadDemo()).find((p) => p.slug === slug);
    if (!found) throw new NotFoundError();
    return found;
  }
  return getJson(`/api/properties/${encodeURIComponent(slug)}`);
}

export async function getStats(): Promise<Stats> {
  if (DEMO) return demoStats(await loadDemo());
  return getJson("/api/stats");
}
