import {
  Box,
  Camera,
  Check,
  ChartNoAxesColumn,
  Home as HomeIcon,
  Layers,
  Mail,
  MapPin,
  Building2,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { assetUrl, getProperties, getStats } from "../api";
import { useGoTo } from "../components/Chrome";
import { PropertyCard } from "../components/PropertyCard";
import { Button, SectionHeading } from "../components/ui";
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
  { icon: Box, title: "3D house view", text: "Turn the model around and scrub it from foundation slab to finished roof." },
  { icon: ChartNoAxesColumn, title: "Cost and budget", text: "Spend against budget, a forecast at completion and a breakdown by trade." },
];

const STEPS = [
  { title: "Survey", text: "Each site is visited and photographed on a regular schedule, from the same viewpoints." },
  { title: "Compare", text: "New photos are paired with the architect render so progress is easy to judge." },
  { title: "Reconcile", text: "Invoices and certified work are matched to the budget, trade by trade." },
  { title: "Hand over", text: "Homes move from final fit-out to completion, with the schedule kept up to date." },
];

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dd className="font-display text-4xl font-bold text-muted sm:text-5xl">{value}</dd>
      <dt className="mt-1 text-lg font-semibold text-muted">{label}</dt>
    </div>
  );
}

const FIELD =
  "flex h-[58px] items-center justify-between gap-3 rounded-lg bg-paper px-4 text-base font-semibold text-muted";

export default function Home() {
  const goTo = useGoTo();
  const [filters, setFilters] = useState<Filters>({ q: "", status: "", type: "", sort: "progress" });
  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const [subscribed, setSubscribed] = useState(false);

  const stats = useAsync(getStats, []);
  const list = useAsync(() => getProperties(filters), [filters.q, filters.status, filters.type, filters.sort]);
  const s = stats.data;

  const onSubscribe = (e: FormEvent) => {
    e.preventDefault();
    setSubscribed(true);
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-36 pt-6 sm:px-12 lg:grid-cols-[1fr_1.12fr]">
          <div>
            <h1 className="font-display text-5xl font-extrabold leading-[1.1] sm:text-7xl">See Your Dream Home Rise</h1>
            <p className="mt-7 max-w-[30rem] text-lg font-semibold leading-relaxed text-muted">
              Follow every build from first dig to handover, with site photos, estimated final renders, a 3D model and
              clear costs.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button onClick={() => goTo("projects")}>Explore projects</Button>
              <Button tone="outline" onClick={() => goTo("process")}>
                How it works
              </Button>
            </div>
          </div>
          <div className="relative aspect-[632/520] overflow-hidden rounded-[28px] bg-sand">
            <img
              src={assetUrl("images/lakeview-villas/render-1.svg")}
              alt="Sample render of a modern villa with large windows"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-6 left-6 rounded-[18px] bg-white px-5 py-3.5 shadow-[0_4px_30px_rgb(43_27_18/0.18)]">
              <p className="font-display text-[22px] font-bold">{s ? `${s.averageProgress}%` : "–"}</p>
              <p className="text-sm font-bold text-muted">Average built, {s ? s.projects : "–"} projects</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search bar overlapping the hero edge */}
      <div className="relative z-10 mx-auto -mt-20 max-w-[1056px] px-6 sm:px-0">
        <div className="grid gap-4 rounded-[18px] bg-sand p-6 shadow-[0_8px_30px_rgb(43_27_18/0.12)] sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:p-[30px]">
          <label className={FIELD}>
            <span className="sr-only">Search by name or city</span>
            <input
              type="search"
              value={filters.q}
              onChange={(e) => set({ q: e.target.value })}
              placeholder="Name or city"
              className="w-full bg-transparent placeholder:text-muted focus:outline-none"
            />
            <MapPin className="size-[22px] shrink-0" />
          </label>
          <label className={FIELD}>
            <span className="sr-only">Stage</span>
            <select
              value={filters.status}
              onChange={(e) => set({ status: e.target.value })}
              className="w-full appearance-none bg-transparent focus:outline-none"
            >
              <option value="">All stages</option>
              {STAGES.filter((st) => s?.statuses[st]).map((st) => (
                <option key={st} value={st}>
                  {st} ({s?.statuses[st]})
                </option>
              ))}
            </select>
            <HomeIcon className="size-[22px] shrink-0" />
          </label>
          <label className={FIELD}>
            <span className="sr-only">Property type</span>
            <select
              value={filters.type}
              onChange={(e) => set({ type: e.target.value })}
              className="w-full appearance-none bg-transparent focus:outline-none"
            >
              <option value="">All types</option>
              {s?.types.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <Building2 className="size-[22px] shrink-0" />
          </label>
          <Button className="sm:col-span-2 lg:col-span-1 lg:h-[58px] lg:w-40" onClick={() => goTo("projects")}>
            Search
          </Button>
        </div>
      </div>

      {/* About */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 sm:px-12 lg:grid-cols-[595fr_514fr] lg:gap-24">
        <div className="aspect-[595/416] overflow-hidden rounded-[18px] bg-sand">
          <img
            src={assetUrl("images/harbor-tower/render-1.svg")}
            alt="Sample render of a residential tower"
            className="h-full w-full object-cover"
          />
        </div>
        <div>
          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-[40px]">
            We Show You Every Step of the Build
          </h2>
          <p className="mt-6 text-lg font-semibold leading-relaxed text-muted">
            Majari Builders follows each home from the first dig to the final handover, so you can see what has been built, what
            is still to come and where the money is going.
          </p>
          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6">
            <Stat value={s ? String(s.projects) : "–"} label="Projects tracked" />
            <Stat value={s ? `${s.averageProgress}%` : "–"} label="Average built" />
            <Stat value={s ? money(s.totalBudget, s.currency) : "–"} label="Total budget" />
          </dl>
        </div>
      </section>

      {/* Why Majari Builders */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-12">
          <SectionHeading
            title="Why Majari Builders"
            sub="Everything you need to follow a build from first dig to handover, on one page."
          />
          <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-[18px] bg-sand p-6 pb-7 shadow-[0_4px_30px_rgb(43_27_18/0.12)]">
                <span className="grid size-[83px] place-items-center rounded-lg bg-sand-light">
                  <f.icon className="size-10 text-muted" strokeWidth={1.5} />
                </span>
                <h3 className="font-display mt-4 text-[22px] font-bold leading-tight">{f.title}</h3>
                <p className="mt-3 text-base font-semibold leading-snug text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24 sm:px-12">
        <SectionHeading title="Homes Under Construction" sub="Follow progress, budget and handover dates for every project." />
        <div className="mt-10 flex justify-end">
          <label className="flex items-center gap-3 text-base font-semibold text-muted">
            Sort by
            <select
              value={filters.sort}
              onChange={(e) => set({ sort: e.target.value as SortKey })}
              className="h-11 rounded-lg bg-sand px-4 text-base font-semibold text-ink"
            >
              {SORTS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {list.error ? (
          <p className="mt-8 rounded-2xl border border-bad/30 bg-bad/5 p-5 text-bad">
            Could not load projects. Is the API running? ({list.error.message})
          </p>
        ) : (
          <div className={`mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 ${list.loading ? "opacity-60" : ""}`}>
            {list.data?.map((p) => <PropertyCard key={p.id} p={p} />)}
          </div>
        )}
        {list.data?.length === 0 && (
          <p className="mt-10 text-center font-semibold text-muted">No projects match these filters.</p>
        )}
      </section>

      {/* Process */}
      <section id="process" className="scroll-mt-16 bg-paper py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-12">
          <SectionHeading title="How Every Build Is Tracked" sub="Four simple steps keep each project up to date." />
          <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((st, i) => (
              <li key={st.title} className="rounded-[18px] bg-white p-6 pb-8 shadow-[0_4px_30px_rgb(43_27_18/0.12)]">
                <span className="font-display grid size-12 place-items-center rounded-full bg-ink text-[22px] font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="font-display mt-4 text-[22px] font-bold">{st.title}</h3>
                <p className="mt-3 text-base font-semibold leading-snug text-muted">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Updates */}
      <section className="bg-white px-6 py-24 sm:px-12">
        <SectionHeading title="Questions About a Build? Get Updates" />
        <ul className="mt-8 flex flex-wrap justify-center gap-x-12 gap-y-3 text-base font-semibold">
          {["Monthly site photo updates", "Cost and budget reports"].map((t) => (
            <li key={t} className="flex items-center gap-2.5">
              <Check className="size-[22px] text-ok" /> {t}
            </li>
          ))}
        </ul>
        <form onSubmit={onSubscribe} className="mx-auto mt-8 flex max-w-[690px] flex-col gap-4 sm:flex-row">
          <label className="flex h-[58px] flex-1 items-center gap-3 rounded-lg bg-sand px-6 shadow-[0_4px_30px_rgb(43_27_18/0.12)]">
            <span className="sr-only">Email address</span>
            <Mail className="size-6 shrink-0 text-muted" />
            <input
              type="email"
              required
              placeholder="Enter your email address..."
              className="w-full bg-transparent text-base font-semibold placeholder:text-muted focus:outline-none"
            />
          </label>
          <Button type="submit" className="h-[58px] sm:w-40">
            Subscribe
          </Button>
        </form>
        {subscribed && (
          <p role="status" className="mt-4 text-center font-semibold text-muted">
            Thanks! This is a demo, so no email is stored or sent.
          </p>
        )}
      </section>
    </>
  );
}
