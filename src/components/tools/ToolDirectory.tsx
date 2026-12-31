import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { getToolPagePath } from "@/lib/primary-tools";
import { filterDirectory, toolCategories, toolDirectory, type DirectoryTool } from "@/lib/tool-directory";

type DirectoryLinkProps = { tool: DirectoryTool; children: ReactNode; className: string; current?: boolean; onSelect?: () => void };

function DirectoryLink({ tool, children, className, current, onSelect }: DirectoryLinkProps) {
  const shared = {
    className, onClick: onSelect, preload: false as const,
    "aria-current": current ? "page" as const : undefined,
    "data-tool-path": tool.path,
  };
  return tool.kind === "utility"
    ? <Link {...shared} to="/tools/utilities/$utilityId" params={{ utilityId: tool.id }}>{children}</Link>
    : <Link {...shared} to={getToolPagePath(tool.id)}>{children}</Link>;
}

function SearchFields({ query, setQuery, category, setCategory, compact = false, compactMobile = false }: {
  query: string; setQuery: (value: string) => void; category: string; setCategory: (value: string) => void; compact?: boolean; compactMobile?: boolean;
}) {
  const id = useId();
  return (
    <div className={compactMobile ? "grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(108px,42%)] gap-2 lg:grid-cols-1" : compact ? "grid gap-2" : "grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(180px,240px)]"}>
      <div className="min-w-0">
        <label htmlFor={id + "-search"} className="sr-only">Search all tools</label>
        <div className="relative">
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input id={id + "-search"} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools…" autoComplete="off"
            className={"min-h-11 w-full min-w-0 rounded-xl border border-border bg-background pl-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal [&::-webkit-search-cancel-button]:hidden " + (query ? "pr-10" : "pr-2")} />
          {query && <button type="button" aria-label="Clear tool search" onClick={() => setQuery("")} className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg hover:bg-foreground/10"><X size={17} aria-hidden="true" /></button>}
        </div>
      </div>
      <div className="relative min-w-0">
        <label htmlFor={id + "-category"} className="sr-only">Tool category</label>
        <SlidersHorizontal size={16} aria-hidden="true" className={"pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground " + (compactMobile ? "hidden lg:block" : "")} />
        <select id={id + "-category"} value={category} onChange={(event) => setCategory(event.target.value)}
          className={"min-h-11 w-full min-w-0 rounded-xl border border-border bg-background py-2 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal " + (compactMobile ? "pl-2 pr-1 lg:pl-9 lg:pr-3" : "pl-9 pr-3")}>
          <option value="All">All categories</option>
          {toolCategories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
    </div>
  );
}

export function UnifiedToolCatalog() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const visible = useMemo(() => filterDirectory(toolDirectory, query, category), [query, category]);
  return (
    <section id="tool-pages" aria-label="Complete tool directory" className="scroll-mt-28">
      <div className="rounded-2xl border border-border bg-ink/75 p-4 shadow-xl sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div><h2 className="font-display text-2xl font-bold sm:text-3xl">All tools</h2><p className="mt-1 text-sm text-muted-foreground">Find any tool by name, category or task.</p></div>
          <p aria-live="polite" className="text-sm font-semibold text-teal">{visible.length} of {toolDirectory.length} tools</p>
        </div>
        <SearchFields {...{ query, setQuery, category, setCategory }} />
        <div className="mt-6 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-all-tools-grid>
          {visible.map((tool) => {
            const Icon = tool.icon;
            return <DirectoryLink key={tool.path} tool={tool}
              className="group flex min-h-[178px] min-w-0 flex-col rounded-xl border border-border bg-background p-4 transition-colors hover:border-teal/60 hover:bg-teal/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal">
              <div className="flex items-start justify-between gap-2">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-teal/20 bg-teal/10 text-teal"><Icon size={20} aria-hidden="true" /></span>
                <span className="rounded-full border border-border px-2 py-1 text-[10px] font-semibold text-muted-foreground">{tool.mode}</span>
              </div>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{tool.category}</p>
              <h3 className="mt-1 break-words font-display text-lg font-bold">{tool.title}</h3>
              <p className="mt-2 line-clamp-3 break-words text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-teal">Open tool <ArrowRight size={14} aria-hidden="true" /></span>
            </DirectoryLink>;
          })}
        </div>
        {!visible.length && <div className="mt-5 rounded-xl border border-dashed border-border p-8 text-center"><p className="font-bold">No tools match your search.</p><button type="button" onClick={() => { setQuery(""); setCategory("All"); }} className="mt-4 rounded-lg border border-teal/30 px-4 py-2 text-sm font-semibold text-teal">Reset filters</button></div>}
      </div>
      <Link to="/tools/utilities" className="mt-5 inline-flex text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-teal">Browser utility quick previews</Link>
    </section>
  );
}

export function ToolPicker({ currentPath, layout = "workspace", showAll = true, onSelect }: {
  currentPath?: string; layout?: "workspace" | "menu"; showAll?: boolean; onSelect?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const list = useRef<HTMLDivElement>(null);
  const current = toolDirectory.find((tool) => tool.path === currentPath);
  const available = showAll ? toolDirectory : toolDirectory.filter((tool) => tool.kind === "primary");
  const visible = filterDirectory(available, query, category);
  const ordered = layout === "workspace" && current ? [...visible.filter((tool) => tool.path === current.path), ...visible.filter((tool) => tool.path !== current.path)] : visible;
  const isWorkspace = layout === "workspace";
  const scroll = (direction: number) => {
    const target = list.current;
    if (!target) return;
    target.scrollBy({ left: direction * Math.max(160, target.clientWidth * 0.8), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <div className={"min-w-0 rounded-2xl border border-border bg-ink text-foreground " + (isWorkspace ? "p-2 sm:p-3 lg:p-4" : "p-3 sm:p-4")}>
      <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
        <Link to="/tools" onClick={onSelect} className="min-w-0 rounded text-sm font-bold text-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal">All {toolDirectory.length} tools</Link>
        <span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{visible.length} shown</span>
        {isWorkspace && <div className="flex shrink-0 gap-1 lg:hidden" role="group" aria-label="Tool carousel controls">
          <button type="button" aria-label="Previous tools" onClick={() => scroll(-1)} className="grid h-11 w-11 place-items-center rounded-lg border border-border hover:bg-foreground/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal"><ChevronLeft size={20} aria-hidden="true" /></button>
          <button type="button" aria-label="Next tools" onClick={() => scroll(1)} className="grid h-11 w-11 place-items-center rounded-lg border border-border hover:bg-foreground/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal"><ChevronRight size={20} aria-hidden="true" /></button>
        </div>}
      </div>
      <div className={isWorkspace ? "mt-1.5 lg:mt-3" : "mt-3"}><SearchFields {...{ query, setQuery, category, setCategory }} compact compactMobile={isWorkspace} /></div>
      {isWorkspace && <p className="sr-only">Swipe horizontally or use the previous and next buttons to browse tools.</p>}
      <div ref={list} data-tool-picker-list={layout} role="group" aria-label="Browse tools"
        style={{ scrollbarWidth: "thin", scrollbarColor: "color-mix(in oklab, var(--foreground) 28%, var(--ink)) var(--ink)" }}
        className={isWorkspace
        ? "mt-2 flex min-w-0 gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-px-1 snap-x snap-proximity py-1 lg:mt-3 lg:max-h-[min(58vh,calc(100dvh-17rem))] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-y-contain lg:snap-none"
        : "mt-3 grid max-h-[min(49vh,calc(100dvh-16rem))] gap-1.5 overflow-y-auto overscroll-contain"}>
        {ordered.map((tool) => {
          const Icon = tool.icon;
          const active = tool.path === currentPath;
          return <DirectoryLink key={tool.path} tool={tool} current={active} onSelect={onSelect}
            className={"flex min-h-12 min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal " + (isWorkspace ? "w-[172px] shrink-0 snap-start lg:w-full " : "w-full ") + (active ? "border-teal/70 bg-teal/15 text-teal" : "border-border bg-background text-foreground hover:border-teal/50 hover:bg-teal/5")}>
            <Icon size={17} className="shrink-0 text-teal" aria-hidden="true" /><span className="min-w-0 break-words font-medium">{tool.title}</span>
          </DirectoryLink>;
        })}
      </div>
      {!ordered.length && <p className="py-3 text-sm text-muted-foreground">No matching tools.</p>}
      {layout === "menu" && <Link to="/tools/utilities" onClick={onSelect} className="mt-3 inline-flex text-xs text-muted-foreground hover:text-teal">Utility quick previews</Link>}
    </div>
  );
}

export function ToolWorkspaceLayout({ currentPath, children }: { currentPath: string; children: ReactNode }) {
  const canCollapse = currentPath === "/tools/resume-builder";
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const sidebarId = useId();
  const collapsed = canCollapse && sidebarCollapsed;
  return (
    <div className={"tool-workspace-shell grid min-w-0 gap-3 pb-6 pt-20 lg:items-start lg:gap-5 lg:pt-24 " + (canCollapse ? "mx-0 max-w-none px-0 " : "mx-auto max-w-[1800px] px-2 sm:px-4 lg:px-5 ") + (collapsed ? "lg:grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_248px] xl:grid-cols-[minmax(0,1fr)_288px]")}>
      <a href="#tool-workspace-content" onClick={(event) => {
        const target = document.getElementById("tool-workspace-content");
        if (!target) return;
        event.preventDefault();
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }} className="fixed left-4 top-20 z-[60] -translate-y-[200vh] rounded-lg bg-teal px-4 py-3 font-bold text-ink focus:translate-y-0 focus:outline focus:outline-2 focus:outline-foreground">Skip to selected tool</a>
      <aside id={sidebarId} data-tool-navigation aria-label="Tool navigation" className={"min-w-0 lg:sticky lg:top-24 lg:order-2 lg:self-start " + (collapsed ? "lg:hidden" : "")}><ToolPicker key={currentPath} currentPath={currentPath} /></aside>
      <div id="tool-workspace-content" tabIndex={-1} className="tool-workspace-content @container/toolcontent min-w-0 scroll-mt-24 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal lg:order-1">
        {canCollapse && <div className="hidden justify-end pb-2 lg:flex">
          <button type="button" onClick={() => setSidebarCollapsed(value => !value)} aria-expanded={!sidebarCollapsed} aria-controls={sidebarId} className="group inline-flex items-center gap-2 rounded-full border border-teal/30 bg-ink px-3 py-2 text-xs font-bold text-foreground shadow-lg shadow-teal/10 transition-colors hover:border-teal hover:text-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal" title={sidebarCollapsed ? "Show tools sidebar" : "Hide tools sidebar"}>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-teal/20 text-teal"><SlidersHorizontal size={15} aria-hidden="true"/></span>
            <span>{sidebarCollapsed ? "Show tools sidebar" : "Hide tools sidebar"}</span>
            {sidebarCollapsed ? <ChevronLeft size={15} aria-hidden="true"/> : <ChevronRight size={15} aria-hidden="true"/>}
          </button>
        </div>}
        {children}
      </div>
    </div>
  );
}
