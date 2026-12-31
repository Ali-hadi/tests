import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Calculator } from "lucide-react";
import { absoluteUrl, createSeo } from "@/lib/seo";
import { localUtilities, type Utility } from "@/lib/local-utilities";
import { ToolPanel } from "./tools.utilities";

function getUtility(id: string) {
  return localUtilities.find((tool) => tool.id === id);
}

function getUtilityOrThrow(id: string) {
  const tool = getUtility(id);
  if (!tool) throw notFound();
  return tool;
}

export const Route = createFileRoute("/tools/utilities/$utilityId")({
  loader: ({ params }) => {
    getUtilityOrThrow(params.utilityId);
  },
  head: ({ params }) => {
    const tool = getUtility(params.utilityId);
    return createSeo({
      title: tool ? `${tool.title} – Free Online Tool | AiTouchSolutions` : "Utility not found | AiTouchSolutions",
      description: tool ? `${tool.title}: ${tool.description} Free browser tool with an example and instant results.` : "This utility is not available. Find another tool in the utility library.",
      path: `/tools/utilities/${params.utilityId}`,
      noIndex: !tool,
    });
  },
  component: UtilityDetailPage,
});

function getGuidance(tool: Utility) {
  switch (tool.category) {
    case "Unit conversion": return "Use the listed unit abbreviations; changing the destination unit changes the result, not the original measurement. Round the answer to the precision you need.";
    case "Statistics": return "Provide every relevant observation using commas or spaces. Results use only your supplied data; population measures are not sample estimates.";
    case "Text & writing": return "Paste a copy of your original text and inspect the transformed result before replacing it. This is a deterministic text utility, not a language model.";
    case "Developer tools": return "Use the sample format as a starting point. Inspect output before including it in a production system; do not treat encoding or formatting as encryption or security validation.";
    case "SEO & marketing": return "Use your own site details or measured campaign values. The result is calculated locally and does not fetch rankings, account data or search analytics.";
    case "Dates & time": return "Use the date or time format shown in the sample. Calendar calculations use Gregorian UTC dates; business-day estimates do not exclude public holidays.";
    case "Design & accessibility": return "Enter the requested source format and compare the result with your actual design. Check accessibility in the finished page, not just the calculated values.";
    case "Business & planning": return "Use consistent currency and time units. Results are mathematical estimates and do not replace a quotation, financial advice, fees or taxes not represented in the inputs.";
    default: return "Use consistent units where required, and check the assumptions in the tool description. Round the result to the precision appropriate for your use.";
  }
}

function UtilityDetailPage() {
  const { utilityId } = Route.useParams();
  const tool = getUtilityOrThrow(utilityId);
  const related = localUtilities.filter((item) => item.category === tool.category && item.id !== tool.id).slice(0, 6);
  const url = absoluteUrl(`/tools/utilities/${tool.id}`);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Tools", item: absoluteUrl("/tools") },
      { "@type": "ListItem", position: 3, name: "Utilities", item: absoluteUrl("/tools/utilities") },
      { "@type": "ListItem", position: 4, name: tool.title, item: url },
    ],
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-32 sm:px-8 lg:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-teal">
        <Link to="/tools">Tools</Link><span aria-hidden> / </span>
        <Link to="/tools/utilities">Utilities</Link><span aria-hidden> / </span>
        <span className="break-words text-muted-foreground" aria-current="page">{tool.title}</span>
      </nav>
      <div className="mt-6 flex items-center gap-3">
        <span className="rounded-xl bg-teal/10 p-3 text-teal"><Calculator aria-hidden /></span>
        <p className="font-mono text-xs uppercase tracking-widest text-teal">{tool.category} · Free online tool</p>
      </div>
      <h1 className="mt-5 max-w-4xl break-words font-display text-4xl font-bold tracking-tight sm:text-6xl">{tool.title}</h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">{tool.description}</p>
      <div className="mt-8 grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0"><ToolPanel key={tool.id} tool={tool} /></div>
        <aside className="min-w-0 space-y-6">
          <section className="rounded-xl border border-border p-5">
            <h2 className="font-display text-2xl font-bold">How to use {tool.title.toLowerCase()}</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-6 text-sm leading-relaxed text-muted-foreground">
              <li>Start with the example or replace {tool.fields.length === 1 ? "the field" : "the fields"}: {tool.fields.map((field) => field.label).join(", ")}.</li>
              <li>Review the instant result, adjusting the input if the tool reports an error.</li>
              <li>Copy the result or reset the example to try another input.</li>
            </ol>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{getGuidance(tool)}</p>
          </section>
          <section className="rounded-xl border border-border p-5" aria-labelledby="utility-example">
            <h2 id="utility-example" className="font-display text-2xl font-bold">Worked example</h2>
            <dl className="mt-4 space-y-3">
              {tool.fields.map((field, index) => <div key={index} className="min-w-0">
                <dt className="text-sm font-semibold">{field.label}</dt>
                <dd className="mt-1 whitespace-pre-wrap break-all rounded bg-foreground/5 p-2 font-mono text-sm">{field.initial || "(empty)"}</dd>
              </div>)}
              <div className="rounded-lg border border-teal/30 bg-teal/5 p-3">
                <dt className="text-sm font-semibold text-teal">Expected result</dt>
                <dd data-example-result className="mt-1 whitespace-pre-wrap break-all font-mono text-sm">{tool.expected || "(empty result)"}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm text-muted-foreground">The same values are prefilled in the live utility so you can reproduce this result. Your inputs stay in your browser.</p>
          </section>
        </aside>
      </div>
      {related.length > 0 && <section className="mt-12 border-t border-border pt-8">
        <h2 className="font-display text-2xl font-bold">Related {tool.category.toLowerCase()} tools</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => <Link key={item.id} to="/tools/utilities/$utilityId" params={{ utilityId: item.id }} className="min-w-0 rounded-lg border border-border p-4 hover:border-teal/50">
            <span className="block font-semibold text-teal">{item.title}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{item.description}</span>
          </Link>)}
        </div>
      </section>}
      <Link to="/tools/utilities" className="mt-10 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 font-semibold text-teal"><ArrowLeft size={16} /> Browse all utilities</Link>
    </div>
  );
}
