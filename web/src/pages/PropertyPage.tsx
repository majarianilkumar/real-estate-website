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
      <section className="relative m-3 min-h-[min(80svh,720px)] overflow-hidden rounded-[28px] bg-steel text-white">
        <img
          src={assetUrl(p.renders[0].url)}
          alt={`${p.name} estimated final render`}
          className="absolute inset-0 h-full w-full object-cover object-[50%_70%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/10 to-ink/75" />
        <div className="relative flex min-h-[min(80svh,720px)] flex-col px-6 pb-8 pt-32 sm:px-12 sm:pb-12">
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium uppercase tracking-wide hover:underline"
          >
            <ArrowLeft className="size-4" /> All projects
          </Link>
          <h1 className="headline mt-10 max-w-5xl text-[clamp(3rem,9vw,8rem)]">{p.name}</h1>

          <div className="mt-auto flex flex-col justify-between gap-8 pt-14 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="text-sm font-medium uppercase tracking-wide text-white/80">
                {p.type} <span className="mx-1 opacity-50">|</span> {p.location.city}, {p.location.region}
              </p>
              <p className="mt-3 text-lg font-light text-white/85">{p.description}</p>
              <p className="mt-3 text-sm text-white/65">Developer: {p.developer}</p>
            </div>
            <div className="grid w-full max-w-sm grid-cols-2 gap-6 rounded-3xl bg-white p-6 text-ink shadow-2xl">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted">{p.status}</p>
                <p className="font-display text-5xl font-light">{p.progress}%</p>
                <p className="text-sm text-muted">built</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted">Handover</p>
                <p className="font-display text-3xl font-light">{monthYear(p.estimatedCompletion)}</p>
                <p className="text-sm text-muted">estimated</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-16 grid max-w-7xl gap-12 px-6 sm:px-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-20">
          <section aria-labelledby="compare-h">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h2 id="compare-h" className="font-display text-4xl font-light">
                Today vs. final
              </h2>
              <div className="flex gap-2" role="group" aria-label="Choose final render">
                {p.renders.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setRenderId(r.id)}
                    aria-pressed={r.id === renderId}
                    className={`rounded-full border px-4 py-1.5 text-sm transition ${
                      r.id === renderId ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink/40"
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
              <h2 id="3d-h" className="font-display mb-5 text-4xl font-light">
                3D view
              </h2>
              <Suspense
                fallback={
                  <div className="grid aspect-[16/10] w-full place-items-center rounded-3xl border border-line bg-white text-muted">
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
            <h2 id="photos-h" className="font-display mb-5 text-4xl font-light">
              Progress photos
            </h2>
            <PhotoStrip photos={photos} selectedId={photoId} onSelect={setPhotoId} />
          </section>

          <section aria-labelledby="miles-h">
            <h2 id="miles-h" className="font-display mb-6 text-4xl font-light">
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
      <div className="mx-auto max-w-3xl px-5 py-40 text-center">
        <h1 className="font-display text-4xl font-light">Project not found</h1>
        <Link to="/" className="mt-6 inline-block text-accent-dark underline">
          Back to all projects
        </Link>
      </div>
    );
  }
  if (error) return <p className="mx-auto max-w-3xl px-5 py-40 text-bad">Could not load this project.</p>;
  if (loading || !data) return <p className="mx-auto max-w-3xl px-5 py-40 text-muted">Loading…</p>;
  return <Content key={data.slug} p={data} />;
}
