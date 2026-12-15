import { Link } from "react-router-dom";
import { assetUrl } from "../api";
import { money, monthYear } from "../lib/format";
import type { PropertySummary } from "../types";
import { ProgressBar } from "./ProgressBar";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{value}</dd>
    </div>
  );
}

export function PropertyCard({ p }: { p: PropertySummary }) {
  return (
    <Link
      to={`/p/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-12px_rgb(22_25_29/0.25)]"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-line">
        <img
          src={assetUrl(p.coverUrl)}
          alt={`${p.name} construction site, latest photo`}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <img
          src={assetUrl(p.renderUrl)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white">
          {p.status}
        </span>
        <div className="absolute bottom-3 right-3 w-28 overflow-hidden rounded-lg border-2 border-white shadow-lg transition-opacity duration-300 group-hover:opacity-0">
          <img src={assetUrl(p.renderUrl)} alt="" aria-hidden="true" className="aspect-[3/2] w-full object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-0.5 text-center font-mono text-[9px] uppercase tracking-wider text-white">
            Final render
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {p.type} · {p.location.city}
        </p>
        <h3 className="font-display mt-1 text-2xl font-semibold leading-tight">{p.name}</h3>

        <div className="mt-4">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-sm text-muted">Built</span>
            <span className="font-mono text-sm font-medium">{p.progress}%</span>
          </div>
          <ProgressBar value={p.progress} label={`${p.name} progress`} />
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4">
          <Fact label="Budget" value={money(p.budget, p.currency)} />
          <Fact label="From" value={money(p.priceFrom, p.currency)} />
          <Fact label="Ready" value={monthYear(p.estimatedCompletion)} />
        </dl>
      </div>
    </Link>
  );
}
