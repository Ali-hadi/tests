// @lovable.dev/vite-tanstack-config already includes the base plugins.
// Do not add duplicate TanStack Start, React, Tailwind, or tsconfig path plugins.
// Vercel publishes the prerendered client output from dist/client.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import newsData from "./src/data/news.json";
import editorialData from "./src/data/editorial-posts.json";
import { localUtilities } from "./src/lib/local-utilities.ts";

const blogPrerenderPages = [
  ...((editorialData as { posts?: Array<{ slug?: string }> }).posts ?? []),
  ...((newsData as { posts?: Array<{ slug?: string }> }).posts ?? []),
]
  .map((post) => post.slug)
  .filter((slug): slug is string => Boolean(slug))
  .map((slug) => ({
    path: `/blog/${slug}`,
    prerender: { enabled: true, outputPath: `/blog/${slug}.html` },
  }));

const utilityPrerenderPages = localUtilities.map((tool) => ({
  path: `/tools/utilities/${tool.id}`,
  prerender: { enabled: true, outputPath: `/tools/utilities/${tool.id}.html` },
}));

export default defineConfig({
  cloudflare: false,
  tanstackStart: {
    server: { entry: "server" },
    prerender: {
      enabled: true,
      crawlLinks: true,
      filter: ({ path }: { path: string }) => !/^\/studio\/video-generator(?:\.html)?\/?$/.test(path),
      failOnError: true,
    },
    pages: [...blogPrerenderPages, ...utilityPrerenderPages],
  },
});
