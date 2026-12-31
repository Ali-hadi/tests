import { createFileRoute, Link, Outlet, useChildMatches } from "@tanstack/react-router";
import { useState } from "react";
import { createSeo } from "@/lib/seo";
import { localUtilities, type Utility } from "@/lib/local-utilities";
import { ArrowLeft, Calculator, Copy, Search } from "lucide-react";

export const Route = createFileRoute("/tools/utilities")({
  head: ({ matches }) => matches[matches.length - 1]?.fullPath !== "/tools/utilities" ? {} : createSeo({
    title: "174 Free Online Utility Tools, Calculators & Converters | AiTouchSolutions",
    description: "Use 174 free browser-based tools for calculations, unit conversions, text formatting, developer tasks and SEO metrics. All processing stays on your device.",
    path: "/tools/utilities",
    keywords: ["free utility tools", "online calculators", "unit converters", "developer tools", "SEO calculators"],
  }),
  component: UtilitiesRoutePage,
});
function UtilitiesRoutePage() {
  return useChildMatches().length ? <Outlet /> : <UtilityLibrary />;
}
const categories = [...new Set(localUtilities.map(t=>t.category))];
const field = "w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal";
export function ToolPanel({tool}: {tool: Utility}) {
  const [values,setValues] = useState(tool.fields.map(f=>f.initial));
  const [copyStatus,setCopyStatus] = useState("");
  let output = "", error = "";
  try {
    if(values.some(v=>v.length>100000)) throw Error("Limit each field to 100,000 characters.");
    output=tool.run(values);
  } catch(e) { error = e instanceof Error ? e.message : "Check your input."; }
  const update=(i:number,v:string)=>{setValues(prev=>prev.map((x,j)=>i===j?v:x));setCopyStatus("");};
  return <section className="min-w-0 rounded-2xl border border-border bg-background p-5 lg:sticky lg:top-28 lg:self-start lg:p-7" aria-labelledby="tool-title">
    <p className="text-xs font-semibold uppercase tracking-widest text-teal">{tool.category}</p>
    <h2 id="tool-title" className="mt-2 break-words font-display text-3xl font-bold">{tool.title}</h2>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
    <div className="mt-5 space-y-4">
    {tool.fields.map((f,i)=><div key={i}><label htmlFor={"utility-field-"+i} className="mb-1.5 block text-sm font-medium">{f.label}</label>
    {f.multiline ? <textarea id={"utility-field-"+i} className={field+" min-h-24 resize-y"} value={values[i]} maxLength={100000} onChange={e=>update(i,e.target.value)}/> : <input id={"utility-field-"+i} className={field} maxLength={100000} value={values[i]} onChange={e=>update(i,e.target.value)}/>}</div>)}
    </div>
    <div className="mt-6 rounded-xl border border-teal/30 bg-teal/5 p-4">
      <p className="text-xs uppercase tracking-wider font-semibold text-teal">Result</p>
      {error ? <p role="alert" className="mt-2 text-sm text-orange">{error}</p> : <output id="utility-result" aria-live="polite" className="mt-2 block max-h-72 overflow-auto whitespace-pre-wrap break-all font-mono text-lg">{output || "(empty result)"}</output>}
    </div>
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" disabled={!!error||!output} onClick={async()=>{try{await navigator.clipboard.writeText(output);setCopyStatus("Copied.");}catch{setCopyStatus("Could not access clipboard. Select and copy the result manually.");}}} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal px-4 font-semibold text-ink disabled:opacity-50"><Copy size={16}/> Copy result</button>
      <button type="button" onClick={()=>{setValues(tool.fields.map(f=>f.initial));setCopyStatus("");}} className="min-h-11 rounded-lg border border-border px-4 font-semibold">Reset example</button>
      <button type="button" onClick={()=>setCopyStatus("Offline tool download: US$1. Payment setup is pending; no money can be collected yet. Online use remains free.")} className="min-h-11 rounded-lg border border-teal/50 px-4 font-semibold text-teal">Download tool · $1</button>
    </div>
    <p role="status" className="mt-2 text-xs text-muted-foreground">{copyStatus}</p>
  </section>
}
function UtilityLibrary(){
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("All");
  const [active,setActive]=useState(localUtilities[0].id);
  const visible=localUtilities.filter(t=>(category==="All"||t.category===category)&&[t.title,t.description,t.category].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  const tool=localUtilities.find(t=>t.id===active)||localUtilities[0];
  const choose=(id:string)=>{setActive(id);if(typeof window!=="undefined"&&window.innerWidth<1024)document.getElementById("utility-workspace")?.scrollIntoView({behavior:"instant",block:"start"});};
  return <div className="mx-auto max-w-[1400px] px-4 pb-20 pt-32 sm:px-8 lg:pt-40">
    <Link to="/tools" className="inline-flex items-center gap-2 text-sm text-teal"><ArrowLeft size={16}/> All AI Touch tools</Link>
    <div className="mt-6 flex items-center gap-3"><span className="rounded-xl bg-teal/10 p-3 text-teal"><Calculator/></span><p className="font-mono text-xs uppercase tracking-widest text-teal">Free utilities · No signup</p></div>
    <h1 className="mt-5 max-w-4xl font-display text-4xl font-bold tracking-tight sm:text-6xl">Free online utility tools</h1>
    <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">Choose from {localUtilities.length} working calculators, converters, writing utilities, developer tools and SEO metrics. Open any tool's dedicated page, or use the quick preview here. All tools run in your browser without uploading your input.</p>
    <div className="mt-8 flex flex-wrap gap-2" aria-label="Filter tools">{["All",...categories].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)} className={"min-h-11 rounded-full border border-border px-4 py-2 text-sm "+(category===c?"bg-teal text-ink font-semibold":"hover:bg-foreground/10")}>{c} <span className="opacity-70">({c==="All"?localUtilities.length:localUtilities.filter(t=>t.category===c).length})</span></button>)}</div>
    <div className="mt-4 max-w-xl"><label htmlFor="utility-search" className="mb-2 block text-sm font-semibold">Search tools</label><div className="relative"><Search size={18} className="absolute left-3 top-3.5 text-muted-foreground" aria-hidden/><input id="utility-search" className={field+" pl-10"} placeholder="Percentage, JSON formatter, length…" value={query} onChange={e=>setQuery(e.target.value)}/></div></div>
    <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_1fr]">
      <div id="utility-workspace" className="scroll-mt-28 min-w-0 lg:order-2"><ToolPanel key={tool.id} tool={tool}/></div>
      <section className="min-w-0 lg:order-1" aria-label="Utility catalog">
        <p aria-live="polite" className="mb-3 text-sm text-muted-foreground">{visible.length} available tools</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{visible.map(t=><article key={t.id} className={"min-w-0 rounded-xl border transition-colors "+(active===t.id?"border-teal bg-teal/5":"border-border hover:border-teal/50")}>
          <Link to="/tools/utilities/$utilityId" params={{utilityId:t.id}} data-utility={t.id} className="block min-h-24 p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal">
            <span className="block font-semibold">{t.title}</span><span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{t.description}</span>
            <span className="mt-2 block text-xs font-semibold text-teal">Open {t.title} →</span>
          </Link>
          <button type="button" aria-pressed={active===t.id} aria-label={"Quick preview: "+t.title} onClick={()=>choose(t.id)} className="min-h-11 px-4 text-xs font-semibold text-muted-foreground hover:text-teal">Quick preview</button>
        </article>)}</div>
        {!visible.length&&<p className="rounded-xl border border-border p-5">No tools match. Try another search.</p>}
      </section>
    </div>
    <section className="mt-12 rounded-xl border border-border p-5"><h2 className="font-display text-2xl font-bold">About these tools</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Results use the stated formulas and supplied inputs. Estimators do not fetch live market rates, search rankings, or advertising performance. Currency conversion needs your own exchange rate. Calculations are for planning and information; check important values before taking action.</p></section>
  </div>
}
