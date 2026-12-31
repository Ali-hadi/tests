import { Sparkles, SearchCheck, BriefcaseBusiness, Image, FileText, Globe2, Megaphone, Clipboard, Layers3, Scale, Bot, type LucideIcon } from "lucide-react";

export type ToolTone = "Professional" | "Casual" | "Academic" | "Marketing" | "Conversational";

export type Tool = {
  id: string;
  name: string;
  shortName: string;
  category: string;
  summary: string;
  icon: LucideIcon;
  accent: "teal" | "orange" | "blue" | "violet";
  metricLabel: string;
  metricValue: string;
  placeholder: string;
  sample: string;
  features: string[];
  workflows: string[];
  outputs: string[];
  backend: string[];
};

export const tones: ToolTone[] = [
  "Professional",
  "Casual",
  "Academic",
  "Marketing",
  "Conversational",
];

export const tools: Tool[] = [
  {
    id: "ai-humanizer",
    name: "AI Humanizer",
    shortName: "Humanizer",
    category: "Writing",
    summary:
      "Powered by Gemini: rewrite pasted text in a more natural, human-sounding way, in your chosen tone.",
    icon: Sparkles,
    accent: "teal",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder: "Paste AI generated text to humanize it...",
    sample:
      "Our platform leverages artificial intelligence to optimize business workflows and improve operational productivity across departments.",
    features: [
      "Tone rewriting",
      "Formatting preservation",
      "Multi-language support",
      "History and exports",
    ],
    workflows: ["Paste AI text", "Choose tone", "Humanize", "Compare", "Copy or download"],
    outputs: ["AI rewrite", "SEO notes", "History item"],
    backend: ["LLM rewrite API", "MongoDB history", "JWT + rate limits", "Prompt safety layer"],
  },
  {
    id: "ai-detector",
    name: "AI Detector",
    shortName: "Detector",
    category: "Analysis",
    summary:
      "Powered by Gemini: an AI estimate of whether text looks AI-generated, with reasoning. It is an estimate, not a verdict — no precise percentage is shown.",
    icon: SearchCheck,
    accent: "orange",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder: "Paste content to scan for AI patterns...",
    sample:
      "In conclusion, it is important to note that this comprehensive solution can significantly enhance productivity and efficiency.",
    features: [
      "Sentence analysis",
      "Suspicious text highlights",
    ],
    workflows: ["Paste text", "Run scan", "Review highlighted terms", "Export report"],
    outputs: ["AI report", "Sentence flags", "Report summary"],
    backend: ["Detection API", "Report generator", "Admin analytics", "Secure scan storage"],
  },
  {
    id: "resume-builder",
    name: "AI Resume Builder",
    shortName: "Resume",
    category: "Career",
    summary:
      "Draft a resume with templates, cover letters, and a print / save-as-PDF export. AI writing help runs on Gemini. No ATS scoring — the keyword checklist is a demo.",
    icon: BriefcaseBusiness,
    accent: "blue",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder: "Enter your target role, experience, achievements, and skills...",
    sample:
      "Frontend developer with 4 years of React, TypeScript, dashboards, performance optimization, and SaaS product experience.",
    features: [
      "ATS templates",
      "Live preview",
      "Cover letters",
      "Skills suggestions",
      "Print / save as PDF",
      "Saved resumes",
    ],
    workflows: ["Add profile", "Pick template", "Optimize for job", "Print / PDF"],
    outputs: ["Resume draft", "Cover letter", "Keyword checklist", "Skill gaps"],
    backend: ["Resume database", "PDF renderer", "Subscriptions", "LinkedIn import queue"],
  },
  {
    id: "thumbnail-generator",
    name: "AI Thumbnail Generator",
    shortName: "Thumbnail",
    category: "Creator",
    summary:
      "Powered by Gemini: get a thumbnail concept and text prompt for your video idea. Text prompt only — no image is generated.",
    icon: Image,
    accent: "violet",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder: "Describe your video topic, niche, emotion, colors, and main text...",
    sample:
      "A bold YouTube thumbnail for a video about building a profitable AI automation agency in 30 days.",
    features: [
      "Prompt enhancement",
      "Text overlay editor",
      "Trending templates",
    ],
    workflows: ["Describe video", "Select style", "Edit overlay", "Copy prompt"],
    outputs: ["Image prompt", "Overlay copy", "Template match"],
    backend: ["Image generation API", "Object storage", "CDN optimization", "Template service"],
  },
  {
    id: "proposal-generator",
    name: "AI Proposal Generator",
    shortName: "Proposal",
    category: "Sales",
    summary:
      "Powered by Gemini: draft a client-ready proposal from your brief.",
    icon: FileText,
    accent: "teal",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder: "Paste the client brief, budget, project details, and your relevant experience...",
    sample:
      "Client needs a MERN developer to build an AI chatbot dashboard with admin panel and Stripe subscription support.",
    features: [
      "Marketplace templates",
      "Client personalization",
      "Tone selection",
      "Keyword optimization",
      "Saved library",
    ],
    workflows: ["Paste brief", "Choose marketplace", "Personalize", "Copy or export"],
    outputs: ["Proposal draft", "CTA options", "Keyword notes"],
    backend: ["Proposal database", "Template library", "Analytics events", "Prompt guardrails"],
  },
  {
    id: "website-generator",
    name: "AI Website Generator",
    shortName: "Website",
    category: "Build",
    summary:
      "Powered by Gemini: get a multi-page website plan outline from a description. A plan, not generated code.",
    icon: Globe2,
    accent: "orange",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder:
      "Describe the website, audience, pages, offer, tone, colors, and required integrations...",
    sample:
      "Create a premium landing page for an AI automation agency with services, pricing, case studies, and contact form.",
    features: [
      "Prompt-to-plan",
      "Multi-page plan",
      "Tailwind support",
      "SEO structure",
      "Preview mockup",
      "Plan export",
    ],
    workflows: ["Describe product", "Generate layout", "Preview pages", "Copy plan"],
    outputs: ["Sitemap", "Components", "Color palette", "SEO checklist"],
    backend: ["Code generation worker", "Preview sandbox", "Hosting integration", "Export builder"],
  },
  {
    id: "caption-generator",
    name: "AI Caption Generator",
    shortName: "Captions",
    category: "Social",
    summary:
      "Powered by Gemini: hooks, captions, and hashtags for your post idea.",
    icon: Megaphone,
    accent: "blue",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder: "Describe your post, platform, audience, offer, and desired tone...",
    sample:
      "A LinkedIn post about how small businesses can use AI automation to save 10 hours per week.",
    features: [
      "Instagram captions",
      "TikTok hooks",
      "LinkedIn posts",
      "Hashtags",
      "Emoji suggestions",
      "Share workflow",
    ],
    workflows: ["Choose platform", "Add topic", "Generate hooks", "Copy or share"],
    outputs: ["Caption set", "Hashtags", "Hook bank", "Engagement tips"],
    backend: ["Caption API", "Trend signals", "Saved campaigns", "Export endpoints"],
  },
  {
    id: "domain-generator",
    name: "AI Domain Name Generator",
    shortName: "Domains",
    category: "Naming",
    summary:
      "Powered by Gemini: brandable name ideas from your keywords. Availability is not checked — verify with a registrar.",
    icon: Clipboard,
    accent: "violet",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder:
      "Enter your startup idea, niche, keywords, target market, and preferred domain extensions...",
    sample:
      "An AI customer support SaaS for ecommerce brands that want fast automated replies and analytics.",
    features: [
      "Brandable names",
      "SEO keywords",
      "Niche filters",
      "Favorites",
      "Save ideas",
    ],
    workflows: ["Add keywords", "Pick niche", "Review names", "Save favorites"],
    outputs: ["Domain ideas", "Taglines", "SEO angle"],
    backend: ["Domain API", "Favorites database", "Keyword analyzer", "CSV export"],
  },
  {
    id: "portfolio-builder",
    name: "AI Portfolio Builder",
    shortName: "Portfolio",
    category: "Creator",
    summary:
      "Powered by Gemini: a portfolio outline for your profile. No site is built or deployed.",
    icon: Layers3,
    accent: "teal",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder:
      "Tell us your role, projects, skills, audience, preferred style, and contact goals...",
    sample:
      "Full-stack MERN developer portfolio with AI projects, SaaS dashboards, client testimonials, and contact form.",
    features: [
      "Portfolio generation",
      "Section preview",
      "Resume integration",
      "Contact forms",
      "SEO setup",
      "Deploy handoff",
    ],
    workflows: ["Add profile", "Choose style", "Generate sections", "Copy outline"],
    outputs: ["Portfolio outline", "Case study copy", "SEO metadata", "Contact CTA"],
    backend: ["Portfolio database", "Deploy integration", "Form handling", "Asset storage"],
  },
  {
    id: "video-generator",
    name: "AI Video Generator",
    shortName: "Video",
    category: "Animation",
    summary: "Create stylized 2D and 3D animated stories with captions and your own audio. Render and export on your device without video credits.",
    icon: Image,
    accent: "violet",
    metricLabel: "Credits",
    metricValue: "None",
    placeholder: "Describe your animated story...",
    sample: "A blue robot walks through a rainy city. Then it waves.",
    features: ["Custom scenes", "2D and 3D", "Captions", "Own audio"],
    workflows: ["Write a story", "Choose animation style", "Edit shots", "Export video"],
    outputs: ["MP4 or WebM", "Saved project"],
    backend: ["On-device renderer", "Browser video codecs"],
  },
  {
    id: "weight-converter",
    name: "Weight Converter",
    shortName: "Weight",
    category: "Calculator",
    summary: "Convert kilograms, pounds, grams, ounces, milligrams and metric tonnes instantly on your device, without sign-up or credits.",
    icon: Scale,
    accent: "teal",
    metricLabel: "Credits",
    metricValue: "None",
    placeholder: "Enter an amount",
    sample: "1",
    features: ["Six mass units", "Instant results", "Swap units", "Copy result"],
    workflows: ["Enter amount", "Choose units", "Copy result"],
    outputs: ["Converted weight"],
    backend: ["On-device calculation"],
  },
  {
    id: "chatbot-saas",
    name: "AI Chatbot SaaS",
    shortName: "Chatbot",
    category: "Platform",
    summary:
      "Powered by Gemini: a chatbot SaaS scope and architecture outline for your use case.",
    icon: Bot,
    accent: "orange",
    metricLabel: "Status",
    metricValue: "Demo",
    placeholder:
      "Describe your chatbot use case, data sources, models, users, and workflow requirements...",
    sample:
      "A customer support chatbot for a SaaS company that can answer from docs, create tickets, and escalate to humans.",
    features: [
      "Demo conversation",
      "Architecture outline",
      "Integration list",
      "Model routing plan",
    ],
    workflows: ["Describe use case", "Review demo chat", "Copy plan"],
    outputs: ["Bot strategy", "Memory plan", "Integration list"],
    backend: ["WebSocket gateway", "Vector memory", "AI key vault", "Tenant analytics"],
  },
];

const toolPagePaths = {
  "ai-humanizer": "/tools/ai-humanizer",
  "ai-detector": "/tools/ai-detector",
  "resume-builder": "/tools/resume-builder",
  "thumbnail-generator": "/tools/thumbnail-generator",
  "proposal-generator": "/tools/proposal-generator",
  "website-generator": "/tools/website-generator",
  "caption-generator": "/tools/caption-generator",
  "domain-generator": "/tools/domain-generator",
  "portfolio-builder": "/tools/portfolio-builder",
  "video-generator": "/tools/video-generator",
  "weight-converter": "/tools/weight-converter",
  "chatbot-saas": "/tools/chatbot-saas",
} as const;

export function getToolPagePath(toolId: string) {
  return toolPagePaths[toolId as keyof typeof toolPagePaths] ?? "/tools";
}

