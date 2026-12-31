import { localUtilities } from "./local-utilities.ts";
import { getToolPagePath, tools } from "./primary-tools.ts";
import { Calculator, CalendarDays, ChartColumn, Code2, FileText, Gauge, Globe2, Palette, Ruler, Scale, Sparkles, type LucideIcon } from "lucide-react";

const categoryIcons: Record<string, LucideIcon> = {
  "Math & everyday": Calculator,
  "Unit conversion": Ruler,
  "Statistics": ChartColumn,
  "Text & writing": FileText,
  "Developer tools": Code2,
  "SEO & marketing": Globe2,
  "Dates & time": CalendarDays,
  "Design & accessibility": Palette,
  "Business & planning": Gauge,
  "AI & creative": Sparkles,
};

const primaryCategories: Record<string, string> = {
  "ai-humanizer": "Text & writing", "ai-detector": "Text & writing",
  "resume-builder": "Business & planning", "proposal-generator": "Business & planning",
  "thumbnail-generator": "AI & creative", "video-generator": "AI & creative",
  "website-generator": "Developer tools", "portfolio-builder": "AI & creative",
  "caption-generator": "SEO & marketing", "domain-generator": "SEO & marketing",
  "chatbot-saas": "Developer tools", "weight-converter": "Unit conversion",
};

export type DirectoryTool = {
  id: string;
  title: string;
  description: string;
  category: string;
  path: string;
  kind: "primary" | "utility";
  mode: "On-device" | "Gemini";
  icon: LucideIcon;
};

export const toolDirectory: DirectoryTool[] = [
  ...tools.map((tool): DirectoryTool => ({
    id: tool.id, title: tool.name, description: tool.summary,
    category: primaryCategories[tool.id] ?? tool.category,
    path: getToolPagePath(tool.id), kind: "primary",
    mode: ["video-generator", "weight-converter"].includes(tool.id) ? "On-device" : "Gemini",
    icon: tool.id === "weight-converter" ? Scale : tool.icon,
  })),
  ...localUtilities.map((tool): DirectoryTool => ({
    id: tool.id, title: tool.title, description: tool.description,
    category: tool.category, path: `/tools/utilities/${tool.id}`, kind: "utility", mode: "On-device",
    icon: categoryIcons[tool.category] ?? Calculator,
  })),
];

export const toolCategories = [...new Set(toolDirectory.map((tool) => tool.category))].sort((a, b) => a.localeCompare(b));

export function filterDirectory(tools: DirectoryTool[], query: string, category = "All") {
  const normalized = query.toLowerCase().trim();
  const words = (value: string) => value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const terms = words(normalized);
  const filtered = tools.filter((tool) => {
    if (category !== "All" && tool.category !== category) return false;
    const tokens = words([tool.title, tool.id, tool.category, tool.description, tool.mode].join(" "));
    return terms.every((term) => tokens.some((token) => token.startsWith(term)));
  });
  if (!terms.length) return filtered;
  const rank = (tool: DirectoryTool) => {
    const title = tool.title.toLowerCase();
    if (title === normalized) return 0;
    if (title.startsWith(normalized)) return 1;
    if (terms.every(term => words(title).some(token => token.startsWith(term)))) return 2;
    return 3;
  };
  return filtered.sort((a, b) => rank(a) - rank(b));
}
