import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type Tone = "dark" | "light" | "ghost" | "ghost-dark";

const TONES: Record<Tone, string> = {
  dark: "bg-ink text-white hover:bg-ink/85",
  light: "bg-white text-ink hover:bg-white/85",
  ghost: "border border-white/60 text-white hover:bg-white/15",
  "ghost-dark": "border border-ink/25 text-ink hover:bg-ink/5",
};

const BASE =
  "inline-flex h-11 items-center gap-3 rounded-full px-6 text-[13px] font-medium uppercase tracking-wide transition";

interface PillProps {
  tone?: Tone;
  children: ReactNode;
  to?: string;
  onClick?: () => void;
}

/** Rounded call-to-action with a small trailing dot. */
export function Pill({ tone = "dark", children, to, onClick }: PillProps) {
  const cls = `${BASE} ${TONES[tone]}`;
  const inner = (
    <>
      {children}
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
    </>
  );
  return to ? (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

/** "/ Label" section marker. */
export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`text-sm font-medium uppercase tracking-wide ${light ? "text-white/70" : "text-muted"}`}>
      <span aria-hidden="true" className="mr-2">
        /
      </span>
      {children}
    </p>
  );
}
