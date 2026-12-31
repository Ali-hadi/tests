# Day 2 staging — 55 additional utility tools

Selection reviewed December 31, 2026. The assignment is to develop the next daily batch independently; these tools are **not deployed, not paid/download-enabled**, and no global search-volume or ranking claim is made.

## Selection evidence and priorities

- The existing Search Console baseline shared by the site owner/parent has 445 recent impressions and 3 clicks (28 days), with evidence of business-service/utility interest: proposal generator 79 vs 109 earlier impressions, chatbot SaaS planning tool 50 vs 0, AI automation 39 vs 187, and custom SaaS 38 vs 85. This supports business and webmaster calculators, not a claim of exact keyword demand per new tool.
- Public search found maintained [age](https://www.calculator.net/age-calculator.html), [date](https://www.calculator.net/date-calculator.html), and [loan](https://www.calculator.net/loan-calculator.html) calculator destinations. Their existence signals established user-facing task categories, not search volumes. These were used for product selection only, not copied implementations.
- Primary references for practical daily calculators: [CDC BMI equation and limitations](https://www.cdc.gov/bmi/about/index.html); [CFPB monthly fixed-payment example](https://www.consumerfinance.gov/ask-cfpb/how-do-mortgage-lenders-calculate-monthly-payments-en-1965/).
- Primary developer and design references: [RFC 4180 CSV format](https://datatracker.ietf.org/doc/html/rfc4180), [RFC 6901 JSON Pointer](https://datatracker.ietf.org/doc/html/rfc6901), [MDN URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams), [W3C WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum), [WCAG enhanced](https://www.w3.org/WAI/WCAG21/Understanding/contrast-enhanced).
- Webmaster priorities: [Google Search Central canonicalization](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro), [localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions), [sitemap protocol](https://www.sitemaps.org/protocol.html), and [Open Graph protocol](https://ogp.me/). The output generators do not simulate Google crawling or rank checks.

Prioritize real user tasks rather than 55 separate near-empty search-result pages. Existing utility catalog remains one useful searchable page; future separate landing pages should be added selectively with genuine help content and only if GSC/real user engagement supports them.

## New catalog

- Dates & time: 10
- Math & everyday: 12
- Business & planning: 10
- Developer tools: 13
- Design & accessibility: 5
- SEO & marketing: 5

All are deterministic, local-browser operations with concrete test vectors; 119 existing tools are unchanged and retained. Total 174. No API, login, secrets, live financial rates, paid provider, or external data. Financial examples are illustrative; health BMI is a numeric screening metric only, not a diagnosis; SEO markup is static syntax generation only. Business days omit holidays and all calendar work is UTC/Gregorian. Untrusted CSV must be opened as text, not spreadsheet formulas. The site owner must independently approve secure payment/delivery infrastructure; the generation code does not implement it.
