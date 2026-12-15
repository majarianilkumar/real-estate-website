import { Box, Camera, ChartNoAxesColumn, Flag, Layers, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { assetUrl, getProperties, getStats } from "../api";
import { useGoTo } from "../components/Chrome";
import { PropertyCard } from "../components/PropertyCard";
import { Eyebrow, Pill } from "../components/ui";
import { useAsync } from "../hooks";
import { money } from "../lib/format";
import { type Filters, type SortKey, STAGES } from "../types";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "progress", label: "Most complete" },
  { value: "eta", label: "Earliest handover" },
  { value: "budget", label: "Largest budget" },
  { value: "name", label: "Name" },
];

const FEATURES = [
  { icon: Camera, title: "Site photos", text: "A dated photo log of every project, from the first excavation to the latest walkthrough." },
  { icon: Layers, title: "Estimated final look", text: "Architect renders show how each building will look when the scaffolding comes down." },
  { icon: SlidersHorizontal, title: "Today vs. final", text: "Drag a slider across any site photo to compare it with the finished render." },
  { icon: Box, title: "3D house view", text: "Turn the model around and scrub it from foundation slab to finished roof and garden." },
  { icon: ChartNoAxesColumn, title: "Cost and budget", text: "Spend against budget, a forecast at completion and a breakdown by trade." },
  { icon: Flag, title: "Milestones", text: "Seven build stages with dates, so you know what is done and what comes next." },
];

const STEPS = [
  { title: "Survey", text: "Each site is visited and photographed on a regular schedule, from the same viewpoints." },
  { title: "Compare", text: "New photos are paired with the architect's render so progress is easy to judge." },
  { title: "Reconcile", text: "Invoices and certified work are matched to the budget, trade by trade." },
  { title: "Hand over", text: "Homes move from final fit-out to completion, with the schedule kept up to date." },
];

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-t border-ink/15 pt-5">
      <dd className="font-display text-5xl font-light sm:text-6xl">{value}</dd>
      <dt className="mt-2 text-muted">{label}</dt>
    </div>
  );
}

export default function Home() {
  const goTo = useGoTo();
  const [filters, setFilters] = useState<Filters>({ q: "", status: "", type: "", sort: "progress" });
  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));

  const stats = useAsync(getStats, []);
  const list = useAsync(() => getProperties(filters), [filters.q, filters.status, filters.type, filters.sort]);
  const all = useAsync(() => getProperties({ q: "", status: "", type: "", sort: "progress" }), []);

  const s = stats.data;
  const statusChips = ["", ...STAGES.filter((st) => s?.statuses[st])];
  const sample = all.data?.[0];

  return (
    <>
      {/* Hero */}
      <section className="relative m-3 min-h-[calc(100svh-24px)] overflow-hidden rounded-[28px] bg-steel text-white">
        <img
          src={assetUrl("images/hero.svg")}
          alt="Sample illustration of a white modern building under construction beside a tower crane"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/45 via-ink/10 to-ink/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/55 via-ink/15 to-transparent" />
        <div className="relative flex min-h-[calc(100svh-24px)] flex-col px-6 pb-8 pt-32 sm:px-12 sm:pb-12">
          <div className="flex items-start justify-between gap-6 text-sm font-medium uppercase tracking-wide">
            <p>Follow every build, together</p>
            <p className="hidden items-center gap-3 sm:flex sm:mt-16">
              <span aria-hidden="true" className="text-2xl leading-none">
                ✳
              </span>
              <span className="max-w-[16ch] leading-snug">Live progress on every sample project</span>
            </p>
          </div>

          <h1 className="headline mt-14 text-[clamp(3.4rem,11.5vw,10.5rem)] sm:mt-20">
            See homes
            <span className="block text-right">being built.</span>
          </h1>

          <div className="mt-auto flex flex-col justify-between gap-10 pt-16 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="text-2xl font-normal">Today&rsquo;s site. Tomorrow&rsquo;s home.</p>
              <p className="mt-3 text-lg font-light text-white/80">
                Compare site photos with the estimated final look, explore a 3D model and follow cost against budget for
                every property under construction.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Pill tone="light" onClick={() => goTo("projects")}>
                  Explore projects
                </Pill>
                <Pill tone="ghost" onClick={() => goTo("process")}>
                  How it works
                </Pill>
              </div>
            </div>

            <div className="w-full max-w-xs rounded-3xl bg-white p-6 text-ink shadow-2xl">
              <p className="font-display text-5xl font-light">{s ? `${s.averageProgress}%` : "–"}</p>
              <p className="mt-2 text-muted">Average build progress across {s ? s.projects : "–"} active projects.</p>
              <div className="mt-5 flex -space-x-2">
                {all.data?.slice(0, 4).map((p) => (
                  <img
                    key={p.id}
                    src={assetUrl(p.renderUrl)}
                    alt=""
                    className="size-10 rounded-full border-2 border-white object-cover"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24 sm:px-12 sm:py-32">
        <Eyebrow>Why Topout</Eyebrow>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <h2 className="font-display text-4xl font-light leading-[1.05] sm:text-6xl">
            Buying or investing in a home that is not finished yet takes trust. We make progress visible.
          </h2>
          <p className="self-end text-lg text-muted">
            Every project page puts the facts in one place: what the site looks like today, what it will look like when
            it is done, and how the money is being spent along the way.
          </p>
        </div>
        <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          <Stat value={s ? String(s.projects) : "–"} label="Projects tracked" />
          <Stat value={s ? `${s.averageProgress}%` : "–"} label="Average built" />
          <Stat value={s ? money(s.totalBudget, s.currency) : "–"} label="Total budget" />
          <Stat value={s ? String(Object.keys(s.statuses).length) : "–"} label="Build stages in progress" />
        </dl>
      </section>

      {/* Features */}
      <section className="bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-12">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <Eyebrow>What you can see</Eyebrow>
              <h2 className="font-display mt-6 max-w-2xl text-4xl font-light leading-[1.05] sm:text-6xl">
                Everything about a build, on one page.
              </h2>
            </div>
            {sample && <Pill to={`/p/${sample.slug}`}>See an example</Pill>}
          </div>
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <li key={f.title} className="flex min-h-64 flex-col rounded-3xl bg-paper p-7">
                <div className="flex items-start justify-between">
                  <span className="font-display text-lg text-muted">0{i + 1}</span>
                  <span className="grid size-11 place-items-center rounded-full bg-white">
                    <f.icon className="size-5" strokeWidth={1.6} />
                  </span>
                </div>
                <h3 className="font-display mt-auto text-3xl font-normal">{f.title}</h3>
                <p className="mt-2 text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="mx-auto max-w-7xl scroll-mt-16 px-6 py-24 sm:px-12 sm:py-32">
        <Eyebrow>Projects</Eyebrow>
        <h2 className="font-display mt-6 max-w-3xl text-4xl font-light leading-[1.05] sm:text-6xl">
          Homes under construction right now.
        </h2>

        <div className="mt-12 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by stage">
            {statusChips.map((st) => {
              const active = filters.status === st;
              return (
                <button
                  key={st || "all"}
                  onClick={() => set({ status: st })}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    active ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink/40"
                  }`}
                >
                  {st || "All stages"}
                  {st && s ? <span className="ml-1.5 text-xs opacity-60">{s.statuses[st]}</span> : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative">
              <span className="sr-only">Search projects</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={filters.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="Search name or city"
                className="h-11 w-full rounded-full border border-ink/15 bg-white pl-10 pr-4 text-sm placeholder:text-muted/70 sm:w-60"
              />
            </label>
            <label>
              <span className="sr-only">Property type</span>
              <select
                value={filters.type}
                onChange={(e) => set({ type: e.target.value })}
                className="h-11 w-full rounded-full border border-ink/15 bg-white px-4 text-sm"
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
                className="h-11 w-full rounded-full border border-ink/15 bg-white px-4 text-sm"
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
          <p className="mt-10 rounded-2xl border border-bad/30 bg-bad/5 p-5 text-bad">
            Could not load projects. Is the API running? ({list.error.message})
          </p>
        ) : (
          <div className={`mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 ${list.loading ? "opacity-60" : ""}`}>
            {list.data?.map((p) => <PropertyCard key={p.id} p={p} />)}
          </div>
        )}
        {list.data?.length === 0 && <p className="mt-10 text-center text-muted">No projects match these filters.</p>}
      </section>

      {/* Process */}
      <section id="process" className="mx-3 scroll-mt-16 rounded-[28px] bg-ink py-24 text-white sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-12">
          <Eyebrow light>Our approach</Eyebrow>
          <h2 className="font-display mt-6 max-w-3xl text-4xl font-light leading-[1.05] sm:text-6xl">
            How every project is tracked.
          </h2>
          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((st, i) => (
              <li key={st.title} className="rounded-3xl bg-white/[0.07] p-7">
                <span className="font-display text-lg text-white/50">0{i + 1}</span>
                <h3 className="font-display mt-16 text-3xl font-normal">{st.title}</h3>
                <p className="mt-2 text-white/70">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Call to action */}
      <section className="relative m-3 mt-3 overflow-hidden rounded-[28px] bg-steel text-white">
        <img
          src={assetUrl(sample?.renderUrl ?? "images/hero.svg")}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-ink/60" />
        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center sm:py-36">
          <h2 className="headline text-5xl sm:text-7xl">From first dig to handover.</h2>
          <p className="mx-auto mt-6 max-w-xl text-lg font-light text-white/80">
            Open any project to compare photos with the final render, turn the 3D model and check the numbers.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Pill tone="light" onClick={() => goTo("projects")}>
              Browse projects
            </Pill>
            {sample && (
              <Pill tone="ghost" to={`/p/${sample.slug}`}>
                Open a 3D model
              </Pill>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
