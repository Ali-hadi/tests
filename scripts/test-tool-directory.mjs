import test from "node:test";
import assert from "node:assert/strict";
import { toolDirectory, filterDirectory, toolCategories } from "../src/lib/tool-directory.ts";
import { localUtilities } from "../src/lib/local-utilities.ts";
import { tools } from "../src/lib/primary-tools.ts";

test("directory contains all tools, with unique existing canonical paths", () => {
  assert.equal(toolDirectory.length, tools.length + localUtilities.length);
  assert.equal(new Set(toolDirectory.map(t => t.path)).size, toolDirectory.length);
  assert.deepEqual(toolDirectory.filter(t => t.kind === "primary").map(t => t.path), tools.map(t => "/tools/" + t.id));
  assert.deepEqual(toolDirectory.filter(t => t.kind === "utility").map(t => t.path), localUtilities.map(t => "/tools/utilities/" + t.id));
});

test("search crosses every tool family and handles category filtering", () => {
  assert.equal(filterDirectory(toolDirectory, "   ").length, toolDirectory.length);
  assert.ok(filterDirectory(toolDirectory, "AI Humanizer").some(t => t.path === "/tools/ai-humanizer"));
  assert.ok(filterDirectory(toolDirectory, "AGE CALCULATOR").some(t => t.path === "/tools/utilities/age-calculator"));
  assert.ok(filterDirectory(toolDirectory, "video").some(t => t.path === "/tools/video-generator"));
  assert.ok(filterDirectory(toolDirectory, "weight").some(t => t.path === "/tools/weight-converter"));
  assert.equal(filterDirectory(toolDirectory, "noSuchToolQuery9342").length, 0);
  for (const category of toolCategories) {
    const result = filterDirectory(toolDirectory, "", category);
    assert.ok(result.length > 0);
    assert.ok(result.every(t => t.category === category));
  }
});
