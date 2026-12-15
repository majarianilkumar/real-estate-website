export interface Photo {
  id: string;
  date: string;
  stage: string;
  caption: string;
  url: string;
}

export interface Render {
  id: string;
  title: string;
  url: string;
}

export interface CostCategory {
  name: string;
  budget: number;
  spent: number;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  type: string;
  developer: string;
  location: { city: string; region: string; country: string };
  status: string;
  progress: number;
  description: string;
  startDate: string;
  estimatedCompletion: string;
  specs: { areaSqm: number; bedrooms: number; bathrooms: number; floors: number };
  sales: { units: number; reserved: number; priceFrom: number; priceTo: number };
  costs: { currency: string; budget: number; spent: number; forecast: number; categories: CostCategory[] };
  milestones: { title: string; date: string; done: boolean }[];
  photos: Photo[];
  renders: Render[];
}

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

export type SortKey = "progress" | "eta" | "budget" | "name";

export interface Filters {
  q: string;
  status: string;
  type: string;
  sort: SortKey;
}

export const STAGES = ["Site preparation", "Foundation", "Structure", "Envelope", "Finishing"] as const;
