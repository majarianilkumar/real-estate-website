import { Menu, Search, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "./ui";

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

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Majari Builders home">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#2B1B12" />
        <path d="M8 24V14h5v10M13 24V8h6v16M19 24V16h5v8" fill="none" stroke="#FEF7F2" strokeWidth="2.2" />
      </svg>
      <span className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">Majari Builders</span>
    </Link>
  );
}

const LINKS: { label: string; id?: string }[] = [
  { label: "Home" },
  { label: "Projects", id: "projects" },
  { label: "Process", id: "process" },
  { label: "Contact", id: "contact" },
];

export function Header() {
  const goTo = useGoTo();
  const [open, setOpen] = useState(false);
  const go = (id?: string) => {
    setOpen(false);
    goTo(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-24 max-w-7xl items-center justify-between px-6 sm:px-12">
        <Logo />
        <ul className="hidden items-center gap-12 text-lg font-semibold md:flex">
          {LINKS.map((l) => (
            <li key={l.label}>
              <button type="button" onClick={() => go(l.id)} className="transition hover:text-muted">
                {l.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Search projects"
            onClick={() => go("projects")}
            className="hidden size-11 place-items-center rounded-full hover:bg-sand/50 sm:grid"
          >
            <Search className="size-6" />
          </button>
          <div className="hidden sm:block">
            <Button onClick={() => go("projects")}>Browse projects</Button>
          </div>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-lg hover:bg-sand/50 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>
      {open && (
        <ul className="mx-6 mb-4 rounded-2xl bg-sand p-3 shadow-xl md:hidden">
          {LINKS.map((l) => (
            <li key={l.label}>
              <button
                type="button"
                onClick={() => go(l.id)}
                className="w-full rounded-xl px-4 py-3 text-left text-lg font-semibold hover:bg-paper/60"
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

const PROJECT_LINKS = [
  ["Lakeview Villas", "lakeview-villas"],
  ["Pine Hill Cottages", "pine-hill-cottages"],
  ["Harbor Tower", "harbor-tower"],
  ["Maple Row Townhomes", "maple-row-townhomes"],
];

export function Footer() {
  const goTo = useGoTo();
  return (
    <footer id="contact" className="bg-sand">
      <div className="mx-auto max-w-7xl px-6 pb-12 pt-20 sm:px-12">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-[16rem] text-lg font-semibold leading-snug text-muted">
              Following every home from first dig to final handover.
            </p>
          </div>
          <div>
            <h3 className="text-[22px] font-bold">Explore</h3>
            <ul className="mt-5 space-y-3.5 text-lg font-semibold text-muted">
              <li>
                <button type="button" onClick={() => goTo("projects")} className="hover:text-ink">
                  Projects
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goTo("process")} className="hover:text-ink">
                  Process
                </button>
              </li>
              <li>3D view</li>
              <li>Cost tracking</li>
            </ul>
          </div>
          <div>
            <h3 className="text-[22px] font-bold">Projects</h3>
            <ul className="mt-5 space-y-3.5 text-lg font-semibold text-muted">
              {PROJECT_LINKS.map(([name, slug]) => (
                <li key={slug}>
                  <Link to={`/p/${slug}`} className="hover:text-ink">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[22px] font-bold">About</h3>
            <ul className="mt-5 space-y-3.5 text-lg font-semibold text-muted">
              <li>About this demo</li>
              <li>Sample data</li>
              <li>
                <a
                  href="https://github.com/majarianilkumar/real-estate-website"
                  className="hover:text-ink"
                  target="_blank"
                  rel="noreferrer"
                >
                  Source code
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-16 text-sm font-bold text-muted">
          Photos, renders and 3D models are generated samples, not real projects.
        </p>
      </div>
    </footer>
  );
}
