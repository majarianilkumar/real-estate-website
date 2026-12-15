import { ArrowLeft } from "lucide-react";
import { Suspense, lazy, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { NotFoundError, assetUrl, getProperty } from "../api";
import { CompareSlider } from "../components/CompareSlider";
import { CostPanel } from "../components/CostPanel";
import { Milestones } from "../components/Milestones";
import { PhotoStrip } from "../components/PhotoStrip";
import { useAsync } from "../hooks";
import { money, monthYear, shortDate } from "../lib/format";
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
      <section className="bg-paper pb-16">
        <div className="mx-auto max-w-7xl px-6 pt-2 sm:px-12">
          <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-semibold hover:text-muted">
            <ArrowLeft className="size-5" /> All projects
          </Link>
          <div className="mt-6 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-lg font-semibold text-muted">
                {p.type} <span className="mx-1 opacity-50">|</span> {p.location.city}, {p.location.region}
              </p>
              <h1 className="font-display mt-3 text-5xl font-extrabold leading-[1.1] sm:text-7xl">{p.name}</h1>
              <p className="mt-5 text-lg font-semibold leading-relaxed text-muted">{p.description}</p>
              <p className="mt-3 text-sm font-bold text-muted">Developer: {p.developer}</p>
            </div>
            <dl className="flex shrink-0 gap-10 rounded-[18px] bg-white px-8 py-7 shadow-[0_4px_30px_rgb(43_27_18/0.12)]">
              <div>
                <dd className="font-display text-4xl font-bold sm:text-5xl">{p.progress}%</dd>
                <dt className="mt-1 text-base font-semibold text-muted">Built, {p.status.toLowerCase()}</dt>
              </div>
              <div>
                <dd className="font-display text-4xl font-bold sm:text-5xl">{monthYear(p.estimatedCompletion)}</dd>
                <dt className="mt-1 text-base font-semibold text-muted">Handover</dt>
              </div>
              <div>
                <dd className="font-display text-4xl font-bold sm:text-5xl">{money(p.costs.budget, p.costs.currency)}</dd>
                <dt className="mt-1 text-base font-semibold text-muted">Budget</dt>
              </div>
            </dl>
          </div>
          <div className="mt-8 h-[260px] overflow-hidden rounded-[28px] bg-sand sm:h-[400px]">
            <img
              src={assetUrl(p.renders[0].url)}
              alt={`${p.name} estimated final render`}
              className="h-full w-full object-cover object-[50%_65%]"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-24 pt-8 sm:px-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-20">
          <section aria-labelledby="compare-h">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h2 id="compare-h" className="font-display text-3xl font-extrabold sm:text-[40px]">
                Today vs. final
              </h2>
              <div className="flex gap-2" role="group" aria-label="Choose final render">
                {p.renders.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setRenderId(r.id)}
                    aria-pressed={r.id === renderId}
                    className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition ${
                      r.id === renderId ? "border-ink bg-ink text-white" : "border-ink text-ink hover:bg-sand/50"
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
              <h2 id="3d-h" className="font-display mb-5 text-3xl font-extrabold sm:text-[40px]">
                3D view
              </h2>
              <Suspense
                fallback={
                  <div className="grid aspect-[16/10] w-full place-items-center rounded-[18px] border border-line bg-white text-muted">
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
            <h2 id="photos-h" className="font-display mb-5 text-3xl font-extrabold sm:text-[40px]">
              Progress photos
            </h2>
            <PhotoStrip photos={photos} selectedId={photoId} onSelect={setPhotoId} />
          </section>

          <section aria-labelledby="miles-h">
            <h2 id="miles-h" className="font-display mb-6 text-3xl font-extrabold sm:text-[40px]">
              Milestones
            </h2>
            <Milestones items={p.milestones} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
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
      <div className="mx-auto max-w-3xl px-5 py-32 text-center">
        <h1 className="font-display text-3xl font-extrabold sm:text-[40px]">Project not found</h1>
        <Link to="/" className="mt-6 inline-block text-accent-dark underline">
          Back to all projects
        </Link>
      </div>
    );
  }
  if (error) return <p className="mx-auto max-w-3xl px-5 py-32 text-bad">Could not load this project.</p>;
  if (loading || !data) return <p className="mx-auto max-w-3xl px-5 py-32 text-muted">Loading…</p>;
  return <Content key={data.slug} p={data} />;
}
