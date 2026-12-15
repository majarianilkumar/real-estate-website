import { Search } from "lucide-react";
import { useState } from "react";
import { getProperties, getStats } from "../api";
import { PropertyCard } from "../components/PropertyCard";
import { useAsync } from "../hooks";
import { money } from "../lib/format";
import { type Filters, type SortKey, STAGES } from "../types";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "progress", label: "Most complete" },
  { value: "eta", label: "Earliest handover" },
  { value: "budget", label: "Largest budget" },
  { value: "name", label: "Name" },
];

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">{label}</dt>
      <dd className="font-display mt-1 text-3xl font-semibold sm:text-4xl">{value}</dd>
    </div>
  );
}

export default function Home() {
  const [filters, setFilters] = useState<Filters>({ q: "", status: "", type: "", sort: "progress" });
  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));

  const stats = useAsync(getStats, []);
  const list = useAsync(() => getProperties(filters), [filters.q, filters.status, filters.type, filters.sort]);

  const s = stats.data;
  const statusChips = ["", ...STAGES.filter((st) => s?.statuses[st])];

  return (
    <>
      <section className="blueprint border-b border-line">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-dark">Properties under construction</p>
          <h1 className="font-display mt-4 max-w-3xl text-5xl font-semibold leading-[1.02] sm:text-7xl">
            Watch every home rise, from first dig to final render.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            Compare today&rsquo;s site photos with the estimated finished look, and follow budget against spend for each
            project.
          </p>
          <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-6 border-t border-ink/15 pt-6">
            <Stat label="Projects" value={s ? String(s.projects) : "–"} />
            <Stat label="Avg. built" value={s ? `${s.averageProgress}%` : "–"} />
            <Stat label="Total budget" value={s ? money(s.totalBudget, s.currency) : "–"} />
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by stage">
            {statusChips.map((st) => {
              const active = filters.status === st;
              return (
                <button
                  key={st || "all"}
                  onClick={() => set({ status: st })}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-1.5 text-sm transition ${
                    active ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink/40"
                  }`}
                >
                  {st || "All stages"}
                  {st && s ? <span className="ml-1.5 font-mono text-xs opacity-60">{s.statuses[st]}</span> : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative">
              <span className="sr-only">Search projects</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={filters.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="Search name or city"
                className="h-10 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-sm placeholder:text-muted/70 sm:w-56"
              />
            </label>
            <label>
              <span className="sr-only">Property type</span>
              <select
                value={filters.type}
                onChange={(e) => set({ type: e.target.value })}
                className="h-10 w-full rounded-lg border border-line bg-card px-3 text-sm"
              >
                <option value="">All types</option>
                {s?.types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Sort by</span>
              <select
                value={filters.sort}
                onChange={(e) => set({ sort: e.target.value as SortKey })}
                className="h-10 w-full rounded-lg border border-line bg-card px-3 text-sm"
              >
                {SORTS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {list.error ? (
          <p className="mt-10 rounded-xl border border-bad/30 bg-bad/5 p-5 text-bad">
            Could not load projects. Is the API running? ({list.error.message})
          </p>
        ) : (
          <div className={`mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${list.loading ? "opacity-60" : ""}`}>
            {list.data?.map((p) => <PropertyCard key={p.id} p={p} />)}
          </div>
        )}
        {list.data?.length === 0 && (
          <p className="mt-10 text-center text-muted">No projects match these filters.</p>
        )}
      </section>
    </>
  );
}
