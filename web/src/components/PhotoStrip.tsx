import { assetUrl } from "../api";
import { shortDate } from "../lib/format";
import type { Photo } from "../types";

interface Props {
  photos: Photo[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function PhotoStrip({ photos, selectedId, onSelect }: Props) {
  const latest = photos.at(-1)?.id;
  return (
    <ol className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-3" aria-label="Progress photos by date">
      {photos.map((ph) => {
        const active = ph.id === selectedId;
        return (
          <li key={ph.id} className="w-44 shrink-0 snap-start">
            <button
              onClick={() => onSelect(ph.id)}
              aria-pressed={active}
              className={`block w-full overflow-hidden rounded-xl border-2 text-left transition ${
                active ? "border-accent" : "border-transparent hover:border-ink/30"
              }`}
            >
              <div className="relative aspect-[3/2] bg-line">
                <img src={assetUrl(ph.url)} alt={ph.caption} loading="lazy" className="h-full w-full object-cover" />
                {ph.id === latest && (
                  <span className="absolute left-2 top-2 rounded bg-accent px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white">
                    Latest
                  </span>
                )}
              </div>
            </button>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-muted">{shortDate(ph.date)}</p>
            <p className="text-sm font-medium leading-snug">{ph.stage}</p>
          </li>
        );
      })}
    </ol>
  );
}
