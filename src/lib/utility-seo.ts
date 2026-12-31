import { localUtilities, type Utility } from "./local-utilities.ts";

// Group by the user's actual task, not by catalogue order. Adjacent links in
// each workflow are reciprocal so no tool gets buried behind the directory.
const workflows: readonly (readonly string[])[] = [
  ["percentage-of-a-number", "percentage-change", "reverse-percentage-calculator", "discount-calculator", "sales-tax-calculator", "tax-inclusive-price-calculator", "tip-bill-split", "unit-price-calculator"],
  ["gross-profit-margin", "markup-calculator", "break-even-units", "marketing-roi-calculator", "monthly-recurring-revenue-calculator", "customer-acquisition-payback", "conversion-funnel-yield"],
  ["simple-interest-estimator", "compound-savings-estimator", "monthly-loan-payment-calculator", "loan-total-interest-calculator", "savings-goal-monthly-deposit", "manual-currency-converter"],
  ["hourly-earnings-estimate", "annual-salary-to-hourly", "freelance-hourly-rate-planner"],
  ["travel-time-calculator", "fuel-cost-calculator", "fuel-economy-calculator", "pace-calculator", "speed-converter", "time-duration-calculator"],
  ["electricity-cost-calculator", "power-unit-converter", "energy-converter", "frequency-converter"],
  ["rectangle-area", "triangle-area", "circle-area", "circle-circumference", "rectangle-perimeter", "right-triangle-hypotenuse", "triangle-side-checker", "area-converter", "length-converter", "angle-converter"],
  ["cylinder-volume", "box-volume", "sphere-volume", "cone-volume", "volume-converter", "density-converter", "pressure-converter", "force-converter", "torque-converter"],
  ["square-root", "power-calculator", "logarithm-calculator", "greatest-common-divisor", "least-common-multiple", "modulo-calculator", "factorial-calculator", "fraction-simplifier", "fraction-arithmetic", "decimal-to-fraction", "proportion-calculator"],
  ["aspect-ratio-height", "image-pixel-count", "print-resolution-calculator", "screen-diagonal-calculator", "pixels-to-rem-converter", "rem-to-pixels-converter"],
  ["video-file-size-estimate", "download-time-estimate", "digital-storage-converter", "data-transfer-rate-converter"],
  ["cooking-recipe-scaling", "temperature-converter", "volume-converter", "fraction-arithmetic", "proportion-calculator"],
  ["paint-coverage-estimate", "tile-quantity-estimate", "rectangle-area"],
  ["weighted-average-calculator", "mean-calculator", "median-calculator", "sum-calculator", "range-calculator", "population-variance", "population-standard-deviation"],
  ["word-counter", "character-counter", "line-counter", "paragraph-counter", "read-time-estimator", "speaking-time-estimator", "word-frequency-counter", "keyword-frequency"],
  ["uppercase-text", "lowercase-text", "title-case-converter", "sentence-case-converter", "reverse-text", "remove-diacritics"],
  ["trim-whitespace", "normalize-spaces", "remove-blank-lines", "remove-duplicate-lines", "sort-lines-alphabetically", "reverse-line-order", "find-and-replace-text", "numbered-list-generator", "bullet-list-generator", "line-prefix-tool", "line-suffix-tool"],
  ["slug-generator", "url-component-encoder", "url-component-decoder", "url-inspector", "query-string-parser", "url-query-builder", "utm-campaign-link-builder"],
  ["json-formatter", "json-minifier", "json-validator", "json-key-sorter", "json-array-deduplicator", "json-pointer-lookup", "json-equality-checker"],
  ["base64-text-encoder", "base64-text-decoder", "html-entity-encoder", "html-entity-decoder", "utf-8-byte-counter", "text-to-utf-8-hexadecimal", "utf-8-hexadecimal-to-text"],
  ["unix-timestamp-to-date", "iso-utc-date-to-unix", "time-unit-converter", "time-duration-calculator", "age-calculator", "days-between-dates", "add-days-to-date", "day-of-week-finder", "business-days-calculator", "leap-year-checker", "day-of-year-calculator", "iso-week-number", "birthday-countdown"],
  ["hex-color-to-rgb", "rgb-to-hex-color", "wcag-contrast-checker", "hsl-to-hex-color", "hex-color-to-hsl"],
  ["decimal-to-binary", "binary-to-decimal", "decimal-to-hexadecimal", "hexadecimal-to-decimal"],
  ["markdown-table-from-tsv", "csv-to-json-converter", "json-to-csv-converter", "tsv-to-csv-converter", "csv-column-extractor"],
  ["uuid-v4-validator", "json-validator", "json-pointer-lookup"],
  ["title-tag-length-checker", "meta-description-length-checker", "hashtag-extractor", "keyword-frequency", "canonical-tag-generator", "robots-txt-generator", "xml-sitemap-generator", "open-graph-tag-generator", "hreflang-link-generator"],
  ["click-through-rate", "conversion-rate", "cost-per-click", "cost-per-acquisition", "cost-per-thousand-impressions", "return-on-ad-spend", "email-open-rate"],
  ["bmi-calculator", "length-converter", "proportion-calculator"],
];

export function relatedUtilities(tool: Utility) {
  const groups = workflows.filter(group => group.includes(tool.id));
  const category = localUtilities.filter(item => item.category === tool.category).map(item => item.id);
  // Additional catalog utilities not yet curated still receive nearby
  // category links. The SEO validator also requires actual rendered inbound
  // links so future additions cannot silently become isolated.
  const matches = groups.length ? groups : [category];
  const related: Utility[] = [];
  const byId = new Map(localUtilities.map(item => [item.id, item]));
  for (let distance = 1; distance <= 3; distance++) {
    for (const group of matches) {
      const index = group.indexOf(tool.id);
      if (index < 0 || group.length < 2) continue;
      for (const step of [distance, -distance]) {
        const id = group[(index + step + group.length) % group.length];
        const item = byId.get(id);
        if (item && item.id !== tool.id && !related.some(other => other.id === item.id)) {
          related.push(item);
        }
      }
    }
  }
  return related.slice(0, 6);
}

const conciseDescriptions: Record<string, string> = {
  "hreflang-link-generator": "Generate one alternate URL annotation for a language or region. Check supported codes and reciprocal and self-referencing links across your pages.",
};

export function utilityMetadata(tool: Utility) {
  const title = `${tool.title} | AI Touch Solutions`;
  const core = conciseDescriptions[tool.id] ?? tool.description.trim();
  const named = `${tool.title}: ${core}`;
  let description = named.length <= 155 ? named : core;
  if (description.length < 95) {
    const additions = [
      " Try the worked example and get instant results in your browser.",
      " Enter values and see the result in your browser.",
      " Try the worked example in your browser.",
    ];
    description += additions.find(suffix => description.length + suffix.length <= 155) ?? "";
  }
  return { title, description };
}
