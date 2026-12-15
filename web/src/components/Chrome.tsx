import { Link } from "react-router-dom";

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Topout home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="6" fill="#16191D" />
        <path d="M8 24V14h5v10M13 24V8h6v16M19 24V16h5v8" fill="none" stroke="#E8590C" strokeWidth="2" />
      </svg>
      <span className="font-display text-2xl font-semibold tracking-tight">Topout</span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <div className="flex items-center gap-5 text-sm">
          <Link to="/" className="font-medium hover:text-accent-dark">
            Projects
          </Link>
          <span className="hidden rounded-full border border-line px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted sm:inline">
            Sample data
          </span>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:justify-between sm:px-8">
        <p>Topout tracks homes from first dig to final handover.</p>
        <p className="font-mono text-xs">Photos and renders are generated samples, not real projects.</p>
      </div>
    </footer>
  );
}
