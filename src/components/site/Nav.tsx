import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import logoDark from "@/assets/logo-dark.png";
import logoWhite from "@/assets/logo-white.png";
import { ToolPicker } from "@/components/tools/ToolDirectory";

const links = [
  { to: "/services", label: "Services" },
  { to: "/what-we-build", label: "Solutions" },
  { to: "/ai-solutions", label: "AI Solutions" },
  { to: "/tools", label: "Tools" },
  { to: "/technologies", label: "Technologies" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/pricing", label: "Pricing" },
  { to: "/blog", label: "Blog News" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Nav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [toolsMenuReady, setToolsMenuReady] = useState(false);
  const isLightHeader = pathname === "/tools/ai-detector";

  const headerClass = isLightHeader
    ? "bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_18px_60px_-52px_rgba(15,23,42,0.45)]"
    : scrolled
      ? "bg-ink/70 backdrop-blur-xl border-b border-border"
      : "bg-transparent";
  const logo = isLightHeader ? logoDark : logoWhite;
  const navBaseClass = isLightHeader ? "text-slate-600" : "text-muted-foreground";
  const navHoverClass = isLightHeader ? "hover:text-slate-950" : "hover:text-foreground";
  const navActiveClass = isLightHeader ? "text-slate-950" : "text-foreground";
  const dropdownClass = isLightHeader
    ? "border-slate-200 bg-white/98 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.45)]"
    : "border-border bg-ink/95 text-foreground shadow-2xl";
  const mobileMenuClass = isLightHeader
    ? "bg-white/98 border-slate-200 text-slate-950"
    : "bg-ink/95 border-border text-foreground";
  const mobileIconClass = isLightHeader ? "bg-slate-950" : "bg-foreground";
  const mobileButtonClass = isLightHeader
    ? "border-slate-200 text-slate-950"
    : "border-border text-foreground";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${headerClass}`}>
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-16 lg:h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <img src={logo} alt="AiTouchSolutions" className="h-7 lg:h-8 w-auto" />
        </Link>
        <nav
          className={`hidden xl:flex items-center gap-5 2xl:gap-8 text-[13px] font-medium ${navBaseClass}`}
        >
          {links.map((l) =>
            l.to === "/tools" ? (
              <div key={l.to} className="relative flex items-center gap-1"
                onMouseEnter={() => { setToolsMenuReady(true); setToolsMenuOpen(true); }}
                onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setToolsMenuOpen(false); }}
                onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setToolsMenuOpen(false); }}
                onKeyDown={(event) => { if (event.key === "Escape") { setToolsMenuOpen(false); event.currentTarget.querySelector("button")?.focus(); } }}>
                <Link to="/tools" className={`relative py-2 transition-colors ${navHoverClass}`} activeProps={{ className: navActiveClass }} onClick={() => setToolsMenuOpen(false)}>Tools</Link>
                <button type="button" aria-label="Browse tools navigation" aria-expanded={toolsMenuOpen} aria-controls="desktop-tool-navigation"
                  className="grid h-9 w-7 place-items-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal"
                  onClick={() => { setToolsMenuReady(true); setToolsMenuOpen((value) => !value); }}>
                  <ChevronDown className={`h-4 w-4 transition-transform ${toolsMenuOpen ? "rotate-180" : ""}`}/>
                </button>
                <div id="desktop-tool-navigation" aria-hidden={!toolsMenuOpen}
                  className={`absolute left-1/2 top-full z-50 w-[min(420px,85vw)] -translate-x-1/2 rounded-xl border p-2 backdrop-blur-xl transition-all duration-200 ${dropdownClass} ${toolsMenuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
                  <ToolPicker currentPath={pathname} layout="menu" showAll={toolsMenuReady} onSelect={() => setToolsMenuOpen(false)} />
                </div>
              </div>
            ) : (
              <Link
                key={l.to}
                to={l.to}
                className={`transition-colors relative py-2 ${navHoverClass}`}
                activeProps={{ className: navActiveClass }}
              >
                {l.label}
              </Link>
            ),
          )}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            to="/contact"
            className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 bg-teal text-ink rounded-full text-[12px] font-bold uppercase tracking-widest hover:bg-teal-glow transition-all"
          >
            Start Project
          </Link>
          <button
            onClick={() => setOpen(!open)}
            className={`xl:hidden w-10 h-10 grid place-items-center rounded-full border ${mobileButtonClass}`}
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            <div className="flex flex-col gap-1.5">
              <span
                className={`block w-4 h-px transition-transform ${mobileIconClass} ${open ? "rotate-45 translate-y-[3px]" : ""}`}
              />
              <span
                className={`block w-4 h-px transition-transform ${mobileIconClass} ${open ? "-rotate-45 -translate-y-[3px]" : ""}`}
              />
            </div>
          </button>
        </div>
      </div>
      {open && (
        <div
          id="mobile-navigation"
          className={`xl:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain backdrop-blur-xl border-t px-4 py-6 flex flex-col gap-4 ${mobileMenuClass}`}
        >
          {links.map((l) =>
            l.to === "/tools" ? (
              <div key={l.to}>
                <Link
                  to="/tools"
                  onClick={() => setOpen(false)}
                  className="font-display text-2xl hover:text-teal"
                >
                  Tools
                </Link>
                <div className="mt-3"><ToolPicker currentPath={pathname} layout="menu" onSelect={() => setOpen(false)} /></div>
              </div>
            ) : (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="font-display text-2xl hover:text-teal"
              >
                {l.label}
              </Link>
            ),
          )}
        </div>
      )}
    </header>
  );
}
