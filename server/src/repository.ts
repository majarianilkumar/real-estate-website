import { readFileSync } from "node:fs";
import {
  PropertiesSchema,
  type ListQuery,
  type Property,
  type PropertySummary,
  type Stats,
} from "./schema.js";

export function summarize(p: Property): PropertySummary {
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

/**
 * Data access layer. Today it reads a validated JSON file into memory.
 * To move to Postgres/SQLite, keep this class's public methods and swap the internals.
 */
export class PropertyRepository {
  private items: Property[];

  constructor(dataFile: string | URL) {
    const raw = JSON.parse(readFileSync(dataFile, "utf8"));
    this.items = PropertiesSchema.parse(raw);
  }

  list(query: ListQuery): PropertySummary[] {
    const q = query.q?.toLowerCase();
    const result = this.items
      .filter((p) => !query.status || p.status === query.status)
      .filter((p) => !query.type || p.type === query.type)
      .filter(
        (p) =>
          !q ||
          [p.name, p.location.city, p.location.region, p.developer].some((s) => s.toLowerCase().includes(q)),
      )
      .map(summarize);

    const sorters: Record<ListQuery["sort"], (a: PropertySummary, b: PropertySummary) => number> = {
      progress: (a, b) => b.progress - a.progress,
      eta: (a, b) => a.estimatedCompletion.localeCompare(b.estimatedCompletion),
      budget: (a, b) => b.budget - a.budget,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return result.sort(sorters[query.sort]);
  }

  get(slug: string): Property | undefined {
    return this.items.find((p) => p.slug === slug);
  }

  stats(): Stats {
    const n = this.items.length;
    const statuses: Record<string, number> = {};
    for (const p of this.items) statuses[p.status] = (statuses[p.status] ?? 0) + 1;
    return {
      projects: n,
      averageProgress: n ? Math.round(this.items.reduce((s, p) => s + p.progress, 0) / n) : 0,
      totalBudget: this.items.reduce((s, p) => s + p.costs.budget, 0),
      totalSpent: this.items.reduce((s, p) => s + p.costs.spent, 0),
      currency: this.items[0]?.costs.currency ?? "EUR",
      statuses,
      types: [...new Set(this.items.map((p) => p.type))].sort(),
    };
  }
}
