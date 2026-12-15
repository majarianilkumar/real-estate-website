import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { assetUrl } from "../api";
import { money, monthYear } from "../lib/format";
import type { PropertySummary } from "../types";
import { ProgressBar } from "./ProgressBar";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm font-bold text-muted">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold">{value}</dd>
    </div>
  );
}

export function PropertyCard({ p }: { p: PropertySummary }) {
  return (
    <Link
      to={`/p/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-[18px] bg-sand shadow-[0_4px_30px_rgb(43_27_18/0.12)] transition hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-track">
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
        <span className="absolute left-4 top-4 rounded-md bg-ink px-3 py-1.5 text-xs font-bold text-white">
          {p.status}
        </span>
        <div className="absolute bottom-4 right-4 w-28 overflow-hidden rounded-lg border-2 border-white shadow-lg transition-opacity duration-300 group-hover:opacity-0">
          <img src={assetUrl(p.renderUrl)} alt="" aria-hidden="true" className="aspect-[3/2] w-full object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-0.5 text-center text-[9px] font-bold text-white">
            Final render
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <h3 className="font-display text-[22px] font-bold leading-tight">{p.name}</h3>
        <p className="flex items-center gap-2 text-base font-semibold text-muted">
          <MapPin className="size-[18px]" /> {p.location.city}
          <span className="text-muted/50">·</span> {p.type}
        </p>

        <div>
          <div className="mb-2 flex items-baseline justify-between text-sm font-bold">
            <span className="text-muted">Built</span>
            <span>{p.progress}%</span>
          </div>
          <ProgressBar value={p.progress} label={`${p.name} progress`} />
        </div>

        <dl className="grid grid-cols-2 gap-3">
          <Fact label="Budget" value={money(p.budget, p.currency)} />
          <Fact label="Handover" value={monthYear(p.estimatedCompletion)} />
        </dl>

        <div className="mt-auto flex items-center justify-between pt-2">
          <p className="font-display text-[22px] font-bold">From {money(p.priceFrom, p.currency)}</p>
          <span className="rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white">View</span>
        </div>
      </div>
    </Link>
  );
}
