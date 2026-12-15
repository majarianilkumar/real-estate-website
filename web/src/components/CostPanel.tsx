import { money, pct } from "../lib/format";
import type { Property } from "../types";

function Bar({ value, tone = "bg-accent" }: { value: number; tone?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
      <div className={`h-full rounded-full ${tone}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export function CostPanel({ p }: { p: Property }) {
  const { costs, sales, specs } = p;
  const over = ((costs.forecast - costs.budget) / costs.budget) * 100;
  const tone = over <= 0.5 ? "text-ok" : over <= 3.5 ? "text-warn" : "text-bad";
  const cur = costs.currency;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-card p-6">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Cost to build</h2>
        <p className="font-display mt-2 text-4xl font-semibold">{money(costs.spent, cur)}</p>
        <p className="text-sm text-muted">
          spent of {money(costs.budget, cur)} budget ({Math.round(pct(costs.spent, costs.budget))}%)
        </p>
        <div className="mt-4">
          <Bar value={pct(costs.spent, costs.budget)} />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">Forecast final</dt>
            <dd className="mt-0.5 text-lg font-semibold">{money(costs.forecast, cur)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">vs. budget</dt>
            <dd className={`mt-0.5 text-lg font-semibold ${tone}`}>
              {over === 0 ? "On budget" : `${over > 0 ? "+" : ""}${over.toFixed(1)}%`}
            </dd>
          </div>
        </dl>

        <h3 className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">By category</h3>
        <ul className="mt-3 space-y-3.5">
          {costs.categories.map((c) => (
            <li key={c.name}>
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span>{c.name}</span>
                <span className="font-mono text-xs text-muted">
                  {money(c.spent, cur)} / {money(c.budget, cur)}
                </span>
              </div>
              <Bar value={pct(c.spent, c.budget)} tone="bg-steel" />
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-line bg-card p-6">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Homes &amp; pricing</h2>
        <p className="font-display mt-2 text-2xl font-semibold">
          {money(sales.priceFrom, cur)} – {money(sales.priceTo, cur)}
        </p>
        <p className="mt-1 text-sm text-muted">
          {sales.reserved} of {sales.units} homes reserved
        </p>
        <div className="mt-3">
          <Bar value={pct(sales.reserved, sales.units)} tone="bg-ok" />
        </div>
        <dl className="mt-5 grid grid-cols-4 gap-2 border-t border-line pt-5 text-center">
          {[
            ["m²", specs.areaSqm],
            ["Beds", specs.bedrooms],
            ["Baths", specs.bathrooms],
            ["Floors", specs.floors],
          ].map(([label, v]) => (
            <div key={label}>
              <dd className="text-xl font-semibold">{v}</dd>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
