import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type Tone = "dark" | "outline" | "light";

const TONES: Record<Tone, string> = {
  dark: "bg-ink text-white hover:bg-muted",
  outline: "border-2 border-ink text-ink hover:bg-ink hover:text-white",
  light: "bg-white text-ink hover:bg-sand-light",
};

const BASE =
  "inline-flex h-[52px] items-center justify-center rounded-lg px-7 text-base font-semibold transition";

interface ButtonProps {
  tone?: Tone;
  children: ReactNode;
  to?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}

/** Rectangular call-to-action, as a link when `to` is given. */
export function Button({ tone = "dark", children, to, onClick, type = "button", className = "" }: ButtonProps) {
  const cls = `${BASE} ${TONES[tone]} ${className}`;
  return to ? (
    <Link to={to} className={cls}>
      {children}
    </Link>
  ) : (
    <button type={type} onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

export function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-[40px]">{title}</h2>
      {sub && <p className="mt-4 text-lg font-semibold leading-relaxed text-muted">{sub}</p>}
    </div>
  );
}
