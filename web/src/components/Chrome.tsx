import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Pill } from "./ui";

/** Scrolls to a section on the home page, navigating there first when needed. */
export function useGoTo() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (id?: string) => {
    const scroll = () => {
      if (!id) window.scrollTo({ top: 0, behavior: "smooth" });
      else document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (pathname === "/") scroll();
    else {
      navigate("/");
      setTimeout(scroll, 150);
    }
  };
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Topout home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? "#fff" : "#0C0E11"} />
        <path
          d="M8 24V14h5v10M13 24V8h6v16M19 24V16h5v8"
          fill="none"
          stroke={light ? "#0C0E11" : "#fff"}
          strokeWidth="2.2"
        />
      </svg>
      <span className="text-xl font-medium tracking-tight">Topout</span>
    </Link>
  );
}

const LINKS: { label: string; id?: string }[] = [
  { label: "Home" },
  { label: "About", id: "about" },
  { label: "Projects", id: "projects" },
  { label: "Process", id: "process" },
];

export function Header() {
  const goTo = useGoTo();
  const [open, setOpen] = useState(false);
  const go = (id?: string) => {
    setOpen(false);
    goTo(id);
  };

  return (
    <header className="fixed inset-x-0 top-6 z-40 px-5 sm:px-12">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/50 bg-white/75 py-2 pl-5 pr-2 shadow-[0_8px_30px_-12px_rgb(12_14_17/0.35)] backdrop-blur-xl"
      >
        <Logo />
        <ul className="hidden items-center gap-8 text-[15px] md:flex">
          {LINKS.map((l) => (
            <li key={l.label}>
              <button type="button" onClick={() => go(l.id)} className="transition hover:text-accent-dark">
                {l.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <Pill onClick={() => go("projects")}>Browse projects</Pill>
          </div>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full hover:bg-ink/5 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      {open && (
        <ul className="mx-auto mt-2 max-w-6xl rounded-3xl border border-white/50 bg-white/90 p-3 shadow-xl backdrop-blur-xl md:hidden">
          {LINKS.map((l) => (
            <li key={l.label}>
              <button
                type="button"
                onClick={() => go(l.id)}
                className="w-full rounded-2xl px-4 py-3 text-left text-lg hover:bg-ink/5"
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

export function Footer() {
  const goTo = useGoTo();
  return (
    <footer className="mx-3 mb-3 mt-24 overflow-hidden rounded-[28px] bg-slate text-white">
      <div className="mx-auto max-w-7xl px-6 pt-14 sm:px-12 sm:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-sm text-lg font-light leading-snug text-white/85">
              Topout follows homes from first dig to final handover, with site photos, estimated final renders, a 3D
              model and a clear view of cost.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium uppercase tracking-wide text-white/60">Quick links</h3>
            <ul className="mt-4 space-y-2 text-lg">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <button type="button" onClick={() => goTo(l.id)} className="hover:underline">
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium uppercase tracking-wide text-white/60">About this demo</h3>
            <p className="mt-4 text-lg font-light text-white/85">
              Photos, renders and 3D models are generated samples, not real projects.
            </p>
          </div>
        </div>
        <p
          aria-hidden="true"
          className="mt-14 select-none text-center text-[clamp(5rem,26vw,22rem)] font-light uppercase leading-[0.8] tracking-[-0.06em] text-white/90"
        >
          Topout
        </p>
      </div>
    </footer>
  );
}
