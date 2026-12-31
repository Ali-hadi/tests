import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { load } from "cheerio";
import { serviceLandingPages } from "../src/lib/service-seo.ts";
import { enterpriseProjects } from "../src/lib/project-catalog.ts";
import { localUtilities } from "../src/lib/local-utilities.ts";

const root = path.resolve("dist/client");
const siteUrl = "https://aitouchsolutions.com";
const sitemap = await readFile("public/sitemap.xml", "utf8");
const robots = await readFile("public/robots.txt", "utf8");
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.ok(locations.length > 0, "sitemap contains canonical URLs");
assert.equal(new Set(locations).size, locations.length, "sitemap URLs are unique");
assert.ok(robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`), "robots.txt references sitemap");

async function htmlFiles(folder) {
  const found = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const fullPath = path.join(folder, entry.name);
    if (entry.isDirectory()) found.push(...(await htmlFiles(fullPath)));
    else if (entry.isFile() && entry.name.endsWith(".html")) found.push(fullPath);
  }
  return found;
}

const pages = await htmlFiles(root);
assert.ok(pages.length > 0, "site build contains prerendered HTML");
const routes = new Set(
  pages.map((file) => {
    const relative = path.relative(root, file).split(path.sep).join("/");
    if (relative === "index.html") return "/";
    if (relative.endsWith("/index.html")) return `/${relative.slice(0, -"/index.html".length)}`;
    return `/${relative.replace(/\.html$/, "")}`;
  }),
);
for (const location of locations) {
  const url = new URL(location);
  assert.equal(url.origin, siteUrl, `${location} is on the canonical site origin`);
  assert.equal(url.search + url.hash, "", `${location} contains no query or fragment`);
  assert.ok(routes.has(url.pathname), `${location} has a prerendered HTML page`);
}
const indexableTitles = new Set();
const indexableDescriptions = new Set();
const utilityInbound = new Map(localUtilities.map(tool => [`/tools/utilities/${tool.id}`, new Set()]));

// A child route can have correct metadata while its parent accidentally renders
// the directory body. Test the actual prerendered HTML, not only its head.
const normalizeText = (value) => value.replace(/\s+/g, " ").trim();
const expectedServicePages = new Map(
  serviceLandingPages.map((service) => [`/services/${service.slug}`, service]),
);
const expectedConceptPages = new Map(
  enterpriseProjects.map((project) => [`/portfolio/${project.id}`, project]),
);
const expectedUtilityPages = new Map(localUtilities.map((tool) => [`/tools/utilities/${tool.id}`, tool]));
assert.equal(expectedUtilityPages.size, localUtilities.length, "utility URLs are unique");
for (const route of expectedUtilityPages.keys()) {
  assert.ok(locations.includes(siteUrl + route), `${route} appears in sitemap`);
}
for (const route of [...expectedServicePages.keys(), ...expectedConceptPages.keys(), ...expectedUtilityPages.keys()]) {
  assert.ok(routes.has(route), `${route} has its own prerendered page`);
}

function assertHeading($, expected, route) {
  const headings = $("main h1");
  assert.equal(headings.length, 1, `${route} has exactly one main H1`);
  assert.equal(normalizeText(headings.text()), expected, `${route} has its own visible H1`);
}

function assertDirectoryLinks($, expectedRoutes, route) {
  const links = new Set(
    $("main a[href]")
      .map((_, element) => $(element).attr("href"))
      .get(),
  );
  for (const childRoute of expectedRoutes) {
    assert.ok(links.has(childRoute), `${route} links to ${childRoute}`);
  }
}

const newsData = JSON.parse(await readFile("src/data/news.json", "utf8"));
const editorialData = JSON.parse(await readFile("src/data/editorial-posts.json", "utf8"));
const visibleNews = [...(editorialData.posts ?? []), ...(newsData.posts ?? [])].filter(
  (post) => post.indexable === true || (post.url && post.excerpt),
);
const blogHtml = await readFile(path.join(root, "blog", "index.html"), "utf8");
assert.ok(visibleNews.length > 20, "more than 20 sourced or editorial posts are available");
for (const post of visibleNews) {
  assert.ok(post.slug, `visible post ${post.title} has a stable slug`);
  assert.ok(
    blogHtml.includes(`href="/blog/${post.slug}"`),
    `blog index displays the post ${post.slug}`,
  );
}

function localPathExists(pathname) {
  const relative = decodeURIComponent(pathname).replace(/^\/+/, "");
  const target = path.join(root, relative);
  return access(target).then(
    () => true,
    async () => {
      try {
        await access(path.join(target, "index.html"));
        return true;
      } catch {
        return false;
      }
    },
  );
}

for (const file of pages) {
  const html = await readFile(file, "utf8");
  const relative = path.relative(root, file).split(path.sep).join("/");
  const route =
    relative === "index.html"
      ? "/"
      : relative.endsWith("/index.html")
        ? `/${relative.slice(0, -"/index.html".length)}`
        : `/${relative.replace(/\.html$/, "")}`;
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i)?.[1]?.trim();
  assert.ok(title, `${file} has a title`);
  assert.ok(description, `${file} has a description`);
  const canonicals = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
  assert.equal(canonicals.length, 1, `${file} has exactly one canonical`);
  const canonical = canonicals[0][1];
  assert.equal(canonical, `${siteUrl}${route}`, `${file} canonical matches its route`);
  const robotsMeta = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i)?.[1] ?? "";
  if (route === "/services") {
    const $ = load(html);
    assertHeading($, "Everything you need to build, launch & scale.", route);
    assertDirectoryLinks($, expectedServicePages.keys(), route);
  } else if (expectedServicePages.has(route)) {
    const $ = load(html);
    const service = expectedServicePages.get(route);
    assertHeading($, `${service.title} for growth teams.`, route);
    assert.ok(
      normalizeText($("main").text()).includes(normalizeText(service.summary)),
      `${route} includes the service-specific summary in the visible body`,
    );
    const schemas = $("main script[type='application/ld+json']")
      .map((_, element) => JSON.parse($(element).text()))
      .get();
    assert.ok(
      schemas.some((schema) =>
        schema["@graph"]?.some(
          (entry) =>
            entry["@type"] === "Service" && entry.name === service.title && entry.url === canonical,
        ),
      ),
      `${route} has service-specific structured data`,
    );
    assert.ok(!robotsMeta.includes("noindex"), `${route} remains indexable`);
  } else if (route === "/portfolio") {
    const $ = load(html);
    assertHeading($, "Examples of systems businesses may need.", route);
    assertDirectoryLinks($, expectedConceptPages.keys(), route);
    assert.equal(robotsMeta, "noindex,follow", `${route} concept directory stays noindex, while links can be followed`);
  } else if (expectedConceptPages.has(route)) {
    const $ = load(html);
    const project = expectedConceptPages.get(route);
    assertHeading($, project.name, route);
    assert.ok(
      normalizeText($("main").text()).includes(normalizeText(project.description)),
      `${route} includes its project-specific description`,
    );
    assert.equal(robotsMeta, "noindex,follow", `${route} illustrative product stays noindex, while links can be followed`);
  }

  if (route === "/tools") {
    const $ = load(html);
    const expectedTools = [
      "ai-humanizer",
      "ai-detector",
      "resume-builder",
      "thumbnail-generator",
      "proposal-generator",
      "website-generator",
      "caption-generator",
      "domain-generator",
      "portfolio-builder",
      "chatbot-saas",
      "video-generator",
      "weight-converter",
      "utilities",
    ];
    assertDirectoryLinks(
      $,
      expectedTools.map((id) => `/tools/${id}`),
      route,
    );
    assert.equal($("main [data-all-tools-grid] a[data-tool-path]").length, expectedTools.length - 1 + localUtilities.length, "Unified hub contains every existing and new tool");
    assertDirectoryLinks($, expectedUtilityPages.keys(), route);
    assert.equal(new Set($("main [data-all-tools-grid] a[data-tool-path]").toArray().map(el => $(el).attr("href"))).size, expectedTools.length - 1 + localUtilities.length, "Unified hub links are unique");
    for (const id of expectedTools) {
      assert.ok($(`header a[href='/tools/${id}']`).length, `navigation links to ${id}`);
    }
  }
  const selectedToolPaths = [
    "/tools/ai-humanizer", "/tools/ai-detector", "/tools/resume-builder", "/tools/thumbnail-generator",
    "/tools/proposal-generator", "/tools/website-generator", "/tools/caption-generator", "/tools/domain-generator",
    "/tools/portfolio-builder", "/tools/chatbot-saas", "/tools/video-generator", "/tools/weight-converter",
    ...expectedUtilityPages.keys(),
  ];
  if (selectedToolPaths.includes(route)) {
    const $ = load(html);
    assert.equal($("main a[href='#tool-workspace-content']").length, 1, `${route} provides a keyboard skip link`);
    assert.equal($("main #tool-workspace-content[tabindex='-1']").length, 1, `${route} skip link reaches a focusable tool workspace`);
    const list = $("main [data-tool-navigation] [data-tool-picker-list=workspace]");
    assert.equal(list.length, 1, `${route} has a single responsive tool navigator`);
    const hrefs = list.find("a[data-tool-path]").toArray().map(el => $(el).attr("href"));
    assert.equal(new Set(hrefs).size, selectedToolPaths.length, `${route} lists every tool without duplicate URLs`);
    for (const path of selectedToolPaths) assert.ok(hrefs.includes(path), `${route} navigator includes ${path}`);
    assert.equal(list.find(`a[href='${route}'][aria-current=page]`).length, 1, `${route} highlights the currently selected tool`);
  }
  if (route === "/tools/utilities") {
    const $ = load(html);
    assertHeading($, "Free online utility tools", route);
    assert.equal($("main a[data-utility]").length, localUtilities.length, "all tools are server-rendered as links");
    assertDirectoryLinks($, expectedUtilityPages.keys(), route);
    assert.equal(normalizeText($("#utility-result").text()), "30", "sample output rendered");
    assert.ok(!robotsMeta.includes("noindex"));
  }
  if (expectedUtilityPages.has(route)) {
    const $ = load(html);
    const tool = expectedUtilityPages.get(route);
    assertHeading($, tool.title, route);
    assert.ok(normalizeText($("main").text()).includes(normalizeText(tool.description)), `${route} shows the tool-specific description`);
    assert.equal(normalizeText($("output#utility-result").text()), normalizeText(tool.expected || "(empty result)"), `${route} renders its own initial result`);
    assert.equal(normalizeText($("[data-example-result]").text()), normalizeText(tool.expected || "(empty result)"), `${route} documents its worked example`);
    assert.equal($("main label[for^='utility-field-']").length, tool.fields.length, `${route} renders all accessible fields`);
    assertDirectoryLinks($, ["/tools/utilities"], route);
    assert.ok($("title").text().length <= 60, `${route} concise title`);
    const snippet = $("meta[name=description]").attr("content") ?? "";
    assert.ok(snippet.length >= 80 && snippet.length <= 160, `${route} concise, informative description`);
    assert.ok(!robotsMeta.includes("noindex"), `${route} remains indexable`);
  }
  if (route === "/tools/weight-converter") {
    const $ = load(html);
    assertHeading($, "Free weight converter", route);
    assert.equal(
      $("main label[for='mass-amount']").length,
      1,
      `${route} has an accessible amount label`,
    );
    assert.equal($("main input#mass-amount").attr("value"), "1", `${route} initial amount`);
    for (const id of ["mass-from", "mass-to"]) {
      assert.equal($(`main label[for='${id}']`).length, 1, `${route} has an accessible unit label`);
      assert.deepEqual(
        $(`main select#${id} option`)
          .map((_, el) => $(el).attr("value"))
          .get(),
        ["kg", "g", "lb", "oz", "t", "mg"],
        `${route} offers all six units`,
      );
    }
    assert.equal(
      normalizeText($("main output#mass-result").text()),
      "2.20462262185 lb",
      `${route} has a server-rendered result`,
    );
    assert.equal(
      $("main table tbody tr").length,
      8,
      `${route} includes useful conversion examples`,
    );
    assert.ok(!robotsMeta.includes("noindex"), `${route} remains indexable`);
  }
  if (route === "/tools/video-generator") {
    const $ = load(html);
    assertHeading($, "Free online video generator", route);
    assert.equal(
      $("main iframe[src='/studio/video-generator']").length,
      1,
      `${route} embeds the local studio`,
    );
    assert.equal(
      $("main a[href='/studio/video-generator']").length,
      1,
      `${route} links to the full-screen studio`,
    );
    assert.ok(!robotsMeta.includes("noindex"), `${route} remains indexable`);
  }
  if (route === "/studio/video-generator") {
    assert.ok(robotsMeta.includes("noindex"), `${route} editor is noindex`);
  }
  if (route.startsWith("/tools/")) {
    const $ = load(html);
    assert.ok(normalizeText($("main h1").text()), `${route} has a visible tool heading`);
  }
  if (!robotsMeta.includes("noindex")) {
    // An indexable heading should remain visible in initial HTML without
    // requiring hydration or an IntersectionObserver callback.
    const $ = load(html);
    for (const element of $("main a[href]").toArray()) {
      const link = $(element);
      const rel = (link.attr("rel") ?? "").toLowerCase().split(/\s+/);
      if (rel.includes("nofollow") || link.closest("[data-tool-navigation]").length) continue;
      const href = new URL(link.attr("href"), canonical);
      if (href.origin === siteUrl && href.pathname !== route && utilityInbound.has(href.pathname)) {
        utilityInbound.get(href.pathname).add(route);
      }
    }
    const mainHeading = $("main h1");
    assert.equal(mainHeading.length, 1, `${route} has exactly one indexable main heading`);
    const headingElements = [
      ...mainHeading.parents().toArray(),
      ...mainHeading.toArray(),
      ...mainHeading.find("*").toArray(),
    ];
    for (const element of headingElements) {
      const style = $(element).attr("style") ?? "";
      assert.doesNotMatch(
        style,
        /(?:^|;)\s*(?:opacity\s*:\s*0|display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:;|$)/i,
        `${route} has visible initial HTML heading without JavaScript`,
      );
    }
    if (route === "/") {
      const hero = $("main img").first();
      assert.equal(hero.attr("fetchpriority"), "high", "homepage hero has high fetch priority");
      assert.equal(hero.attr("width"), "1920", "homepage hero intrinsic width");
      assert.equal(hero.attr("height"), "1080", "homepage hero intrinsic height");
      assert.notEqual(hero.attr("loading"), "lazy", "homepage hero remains eager");
    }
    assert.ok(locations.includes(canonical), `${file} canonical belongs in sitemap`);
    assert.ok(!indexableTitles.has(title.toLowerCase()), `${file} has a unique indexable title`);
    assert.ok(
      !indexableDescriptions.has(description.toLowerCase()),
      `${file} has a unique indexable description`,
    );
    indexableTitles.add(title.toLowerCase());
    indexableDescriptions.add(description.toLowerCase());
  } else {
    assert.ok(!locations.includes(canonical), `${file} noindex URL is excluded from sitemap`);
    if (route.startsWith("/blog/")) {
      assert.equal(robotsMeta, "noindex,follow", `${file} stays archived without blocking link discovery`);
      assert.match(html, /Archived feed entry/i, `${file} explains its archived status`);
      assert.doesNotMatch(html, /keeps the brief internal|brief stores the story in JSON/i);
    }
  }

  for (const match of html.matchAll(
    /<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    assert.doesNotThrow(() => JSON.parse(match[1]), `${file} has valid JSON-LD`);
  }

  for (const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1/gi)) {
    const href = match[2].replaceAll("&amp;", "&");
    if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:|data:)/i.test(href)) continue;
    const destination = new URL(href, canonical);
    if (destination.origin !== siteUrl) continue;
    const pathname = decodeURIComponent(destination.pathname).replace(/\/$/, "") || "/";
    if (/\.[a-z0-9]{2,8}$/i.test(pathname)) {
      assert.ok(await localPathExists(pathname), `${file} local asset exists: ${pathname}`);
    } else {
      assert.ok(routes.has(pathname), `${file} internal route exists: ${pathname}`);
    }
  }

  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    assert.match(match[0], /\balt\s*=/i, `${file} image has an alt attribute`);
  }
}
for (const [route, sources] of utilityInbound) {
  assert.ok(sources.has("/tools/utilities"), `${route} receives the catalog link`);
  assert.ok([...sources].filter(source => source.startsWith("/tools/utilities/")).length >= 2, `${route} receives at least two distinct peer links`);
}
// Verify actual SSR responses as well as static HTML. Static Vercel hosting
// independently returns 404 for missing generated files (no catch-all rewrite).
const { default: server } = await import("../dist/server/server.js");
for (const missingRoute of [
  "/services/nonexistent-seo-test",
  "/services/%24serviceId",
  "/portfolio/nonexistent-seo-test",
  "/tools/nonexistent-seo-test",
  "/tools/utilities/nonexistent-seo-test",
]) {
  const response = await server.fetch(new Request(`${siteUrl}${missingRoute}`), {}, {});
  assert.equal(response.status, 404, `${missingRoute} returns HTTP 404, not a soft 200`);
  await response.text();
  assert.ok(!routes.has(missingRoute), `${missingRoute} is not prerendered`);
  assert.ok(!locations.includes(`${siteUrl}${missingRoute}`), `${missingRoute} is not in sitemap`);
}
console.log(
  `Validated ${pages.length} prerendered HTML pages and ${locations.length} sitemap URLs.`,
);
