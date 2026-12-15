import { z } from "zod";

const Photo = z.object({
  id: z.string(),
  date: z.string(),
  stage: z.string(),
  caption: z.string(),
  url: z.string(),
});

const Render = z.object({
  id: z.string(),
  title: z.string(),
  url: z.string(),
});

const Category = z.object({
  name: z.string(),
  budget: z.number(),
  spent: z.number(),
});

const Model = z.object({
  floorHeight: z.number(),
  wall: z.string(),
  accent: z.string(),
  roof: z.string(),
  volumes: z
    .array(
      z.object({
        x: z.number(),
        z: z.number(),
        w: z.number(),
        d: z.number(),
        floors: z.number().int().min(1),
        roof: z.enum(["flat", "gable"]),
        wall: z.string().optional(),
      }),
    )
    .min(1),
});

export const PropertySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  type: z.string(),
  developer: z.string(),
  location: z.object({ city: z.string(), region: z.string(), country: z.string() }),
  status: z.string(),
  progress: z.number().min(0).max(100),
  description: z.string(),
  startDate: z.string(),
  estimatedCompletion: z.string(),
  specs: z.object({
    areaSqm: z.number(),
    bedrooms: z.number(),
    bathrooms: z.number(),
    floors: z.number(),
  }),
  sales: z.object({
    units: z.number(),
    reserved: z.number(),
    priceFrom: z.number(),
    priceTo: z.number(),
  }),
  costs: z.object({
    currency: z.string(),
    budget: z.number(),
    spent: z.number(),
    forecast: z.number(),
    categories: z.array(Category),
  }),
  milestones: z.array(z.object({ title: z.string(), date: z.string(), done: z.boolean() })),
  photos: z.array(Photo).min(1),
  renders: z.array(Render).min(1),
  model: Model.optional(),
});

export type Property = z.infer<typeof PropertySchema>;

export const PropertiesSchema = z.array(PropertySchema);

export const ListQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  status: z.string().trim().max(40).optional(),
  type: z.string().trim().max(40).optional(),
  sort: z.enum(["progress", "eta", "budget", "name"]).default("progress"),
});

export type ListQuery = z.infer<typeof ListQuerySchema>;

export interface PropertySummary {
  id: string;
  slug: string;
  name: string;
  type: string;
  location: Property["location"];
  status: string;
  progress: number;
  estimatedCompletion: string;
  lastUpdated: string;
  coverUrl: string;
  renderUrl: string;
  currency: string;
  budget: number;
  spent: number;
  priceFrom: number;
  units: number;
  reserved: number;
}

export interface Stats {
  projects: number;
  averageProgress: number;
  totalBudget: number;
  totalSpent: number;
  currency: string;
  statuses: Record<string, number>;
  types: string[];
}
