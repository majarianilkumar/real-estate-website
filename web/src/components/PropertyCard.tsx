import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { assetUrl } from "../api";
import { money, monthYear } from "../lib/format";
import type { PropertySummary } from "../types";
import { ProgressBar } from "./ProgressBar";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-0.5 text-[15px] font-medium">{value}</dd>
    </div>
  );
}

export function PropertyCard({ p }: { p: PropertySummary }) {
  return (
    <Link to={`/p/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-line">
        <img
          src={assetUrl(p.coverUrl)}
          alt={`${p.name} construction site, latest photo`}
          className="absolute inset-0 h-full w-full object-cover object-[50%_65%] transition duration-700 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <img
          src={assetUrl(p.renderUrl)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[50%_65%] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          loading="lazy"
        />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/35 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wide backdrop-blur">
          {p.status}
        </span>
        <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/90 text-ink transition group-hover:bg-ink group-hover:text-white">
          <ArrowUpRight className="size-5" />
        </span>
        <div className="absolute bottom-4 left-4 w-28 overflow-hidden rounded-xl border-2 border-white shadow-lg transition-opacity duration-300 group-hover:opacity-0">
          <img src={assetUrl(p.renderUrl)} alt="" aria-hidden="true" className="aspect-[3/2] w-full object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-0.5 text-center text-[9px] uppercase tracking-wider text-white">
            Final render
          </span>
        </div>
      </div>

      <div className="px-1 pt-5">
        <p className="text-sm uppercase tracking-wide text-muted">
          {p.type} <span className="mx-1 text-line">|</span> {p.location.city}
        </p>
        <h3 className="font-display mt-1.5 text-3xl font-normal leading-tight">{p.name}</h3>

        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={p.progress} label={`${p.name} progress`} />
          <span className="text-sm font-medium tabular-nums">{p.progress}%</span>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-ink/10 pt-4">
          <Fact label="Budget" value={money(p.budget, p.currency)} />
          <Fact label="From" value={money(p.priceFrom, p.currency)} />
          <Fact label="Ready" value={monthYear(p.estimatedCompletion)} />
        </dl>
      </div>
    </Link>
  );
}
