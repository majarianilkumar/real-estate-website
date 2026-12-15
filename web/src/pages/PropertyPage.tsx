import { ArrowLeft } from "lucide-react";
import { Suspense, lazy, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { NotFoundError, assetUrl, getProperty } from "../api";
import { CompareSlider } from "../components/CompareSlider";
import { CostPanel } from "../components/CostPanel";
import { Milestones } from "../components/Milestones";
import { PhotoStrip } from "../components/PhotoStrip";
import { useAsync } from "../hooks";
import { monthYear, shortDate } from "../lib/format";
import type { Property } from "../types";

const HouseViewer = lazy(() => import("../components/HouseViewer"));

function Content({ p }: { p: Property }) {
  const photos = useMemo(() => [...p.photos].sort((a, b) => a.date.localeCompare(b.date)), [p.photos]);
  const [photoId, setPhotoId] = useState(photos.at(-1)!.id);
  const [renderId, setRenderId] = useState(p.renders[0].id);
  const photo = photos.find((x) => x.id === photoId)!;
  const render = p.renders.find((x) => x.id === renderId)!;

  return (
    <>
      <section className="blueprint border-b border-line">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-8 sm:px-8">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> All projects
          </Link>
          <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-dark">
                {p.type} · {p.location.city}, {p.location.region}
              </p>
              <h1 className="font-display mt-3 text-5xl font-semibold leading-[1.02] sm:text-6xl">{p.name}</h1>
              <p className="mt-5 text-lg text-muted">{p.description}</p>
              <p className="mt-3 text-sm text-muted">Developer: {p.developer}</p>
            </div>
            <div className="flex shrink-0 gap-8 border-t border-ink/15 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{p.status}</p>
                <p className="font-display text-5xl font-semibold text-accent-dark">{p.progress}%</p>
                <p className="text-sm text-muted">built</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Handover</p>
                <p className="font-display text-3xl font-semibold">{monthYear(p.estimatedCompletion)}</p>
                <p className="text-sm text-muted">estimated</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-12">
          <section aria-labelledby="compare-h">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h2 id="compare-h" className="font-display text-3xl font-semibold">
                Today vs. final
              </h2>
              <div className="flex gap-2" role="group" aria-label="Choose final render">
                {p.renders.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setRenderId(r.id)}
                    aria-pressed={r.id === renderId}
                    className={`rounded-full border px-3.5 py-1 text-sm transition ${
                      r.id === renderId ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink/40"
                    }`}
                  >
                    {r.title}
                  </button>
                ))}
              </div>
            </div>
            <CompareSlider
              before={assetUrl(photo.url)}
              after={assetUrl(render.url)}
              beforeLabel={`Site · ${shortDate(photo.date)}`}
              afterLabel="Estimated final"
              beforeAlt={photo.caption}
              afterAlt={`${p.name} estimated final render, ${render.title.toLowerCase()}`}
            />
            <p className="mt-3 text-sm text-muted">
              <span className="font-medium text-ink">{shortDate(photo.date)}:</span> {photo.caption}. Drag the handle,
              or pick any earlier photo below to compare it with the final render.
            </p>
          </section>

          {p.model && (
            <section aria-labelledby="3d-h">
              <h2 id="3d-h" className="font-display mb-4 text-3xl font-semibold">
                3D view
              </h2>
              <Suspense
                fallback={
                  <div className="grid aspect-[16/10] w-full place-items-center rounded-2xl border border-line bg-card text-muted">
                    Loading 3D model…
                  </div>
                }
              >
                <HouseViewer model={p.model} progress={p.progress} />
              </Suspense>
              <p className="mt-3 text-sm text-muted">
                A simplified model of the building. Drag the slider to see it from foundation to finished.
              </p>
            </section>
          )}

          <section aria-labelledby="photos-h">
            <h2 id="photos-h" className="font-display mb-4 text-3xl font-semibold">
              Progress photos
            </h2>
            <PhotoStrip photos={photos} selectedId={photoId} onSelect={setPhotoId} />
          </section>

          <section aria-labelledby="miles-h">
            <h2 id="miles-h" className="font-display mb-5 text-3xl font-semibold">
              Milestones
            </h2>
            <Milestones items={p.milestones} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <CostPanel p={p} />
        </aside>
      </div>
    </>
  );
}

export default function PropertyPage() {
  const { slug = "" } = useParams();
  const { data, error, loading } = useAsync(() => getProperty(slug), [slug]);

  if (error instanceof NotFoundError) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl font-semibold">Project not found</h1>
        <Link to="/" className="mt-6 inline-block text-accent-dark underline">
          Back to all projects
        </Link>
      </div>
    );
  }
  if (error) return <p className="mx-auto max-w-3xl px-5 py-24 text-bad">Could not load this project.</p>;
  if (loading || !data) return <p className="mx-auto max-w-3xl px-5 py-24 text-muted">Loading…</p>;
  return <Content key={data.slug} p={data} />;
}
