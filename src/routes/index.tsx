import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import heroBg from "@/assets/hero-bg.jpg";
import case1 from "@/assets/case-1.jpg";
import case2 from "@/assets/case-2.jpg";
import case3 from "@/assets/case-3.jpg";
import { Reveal } from "@/components/site/Reveal";
import { createSeo, siteConfig } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    createSeo({
      title: siteConfig.defaultTitle,
      description: siteConfig.defaultDescription,
      path: "/",
      keywords: ["AI software solutions", "AI automation agency", "custom web apps"],
    }),
  component: HomePage,
});

const services = [
  {
    n: "01",
    slug: "ai-agent-development",
    t: "AI Agents",
    d: "AI agents that can use tools and business data to support defined, multi-step workflows.",
  },
  {
    n: "02",
    slug: "ai-automation",
    t: "Automation",
    d: "Custom workflow automation that replaces manual ops — from data pipelines to internal tools.",
  },
  {
    n: "03",
    slug: "custom-saas-development",
    t: "Custom SaaS",
    d: "Scalable cloud-native platforms built with Next.js, TypeScript, and high-performance architectures.",
  },
  {
    n: "04",
    slug: "web-application-development",
    t: "Web & Mobile",
    d: "Full-stack web apps, native iOS/Android, and cross-platform with React Native or Flutter.",
  },
  {
    n: "05",
    slug: "crm-erp-development",
    t: "CRM / ERP",
    d: "Bespoke internal tooling for complex global operations with localized security and compliance.",
  },
  {
    n: "06",
    slug: "cloud-devops-services",
    t: "Cloud & DevOps",
    d: "AWS, GCP, Azure, Docker, Kubernetes — production-grade infra with CI/CD pipelines.",
  },
];

const techCategories = [
  {
    label: "Frontend",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "Vue",
      "Nuxt",
      "Angular",
      "Svelte",
      "Tailwind",
      "GSAP",
      "Framer Motion",
    ],
  },
  {
    label: "Backend",
    items: ["Node.js", "NestJS", "Express", "Python", "Django", "Laravel", "Spring", "Go", ".NET"],
  },
  {
    label: "AI / ML",
    items: [
      "OpenAI",
      "LangChain",
      "LlamaIndex",
      "Pinecone",
      "Hugging Face",
      "TensorFlow",
      "PyTorch",
      "RAG",
      "Computer Vision",
    ],
  },
  {
    label: "Cloud / DevOps",
    items: ["AWS", "GCP", "Azure", "Vercel", "Docker", "Kubernetes", "GitHub Actions", "CI/CD"],
  },
  {
    label: "Database",
    items: ["PostgreSQL", "MongoDB", "MySQL", "Redis", "Supabase", "Firebase", "Elasticsearch"],
  },
  { label: "Mobile", items: ["React Native", "Flutter", "Swift", "Kotlin"] },
];

const projects = [
  {
    img: case1,
    tag: "Enterprise AI",
    t: "NeuralCore Analytics",
    d: "Illustrative logistics dashboard concept for route health, inventory signals, and operational planning.",
  },
  {
    img: case2,
    tag: "Automation",
    t: "AutoFlow Engine",
    d: "Illustrative workflow automation concept for approvals, task routing, and operational visibility.",
  },
  {
    img: case3,
    tag: "Mobile · iOS/Android",
    t: "Pulse Health App",
    d: "Illustrative mobile health product concept for appointments, reminders, and patient communication.",
  },
];

const welcomeMessages = [
  "Welcome. What are you hoping to build?",
  "Good to have you here. Tell us what needs to work better.",
  "Have a product idea? Let's explore what it could become.",
  "Welcome to AiTouchSolutions. Start with the problem you want to solve.",
  "New project or existing product, there is a good place to start.",
  "Looking for a technology partner? Explore how we work.",
  "Thanks for stopping by. What would you like to make possible?",
  "A workflow to improve, an app to launch, or an idea to test?",
];

function WelcomeMessage() {
  const [message, setMessage] = useState(welcomeMessages[0]);
  useEffect(() => {
    try {
      const previous = sessionStorage.getItem("ats-welcome-message");
      const options = welcomeMessages.filter((item) => item !== previous);
      const next = options[Math.floor(Math.random() * options.length)];
      sessionStorage.setItem("ats-welcome-message", next);
      setMessage(next);
    } catch {
      setMessage(welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)]);
    }
  }, []);
  return <span aria-live="polite">{message}</span>;
}

function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  return (
    <>
      {/* HERO */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center pt-24 pb-12 overflow-hidden"
      >
        <motion.div style={{ y, scale, opacity }} className="absolute inset-0 -z-10">
          <img
            src={heroBg}
            alt=""
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/40 to-background" />
          <div className="absolute inset-0 grid-overlay opacity-30" />
          <div className="hero-wave-field" aria-hidden="true">
            <span className="hero-wave hero-wave-a" />
            <span className="hero-wave hero-wave-b" />
            <span className="hero-wave hero-wave-c" />
          </div>
        </motion.div>

        <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10 w-full">
          <motion.div
            initial={{ opacity: 1, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 glass rounded-full text-[10px] font-mono uppercase tracking-[0.3em] text-teal mb-10"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-teal opacity-75 animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal" />
            </span>
            <WelcomeMessage />
          </motion.div>

          <h1 className="font-display font-bold text-[clamp(2.6rem,9vw,9rem)] leading-[0.9] tracking-[-0.04em] max-w-[18ch]">
            <motion.span
              initial={{ opacity: 1, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
              className="block"
            >
              AI-Powered
            </motion.span>
            <motion.span
              initial={{ opacity: 1, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
              className="block gradient-text"
            >
              Software Solutions
            </motion.span>
            <motion.span
              initial={{ opacity: 1, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              className="block text-foreground/70"
            >
              for the Future
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 1, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-10 max-w-xl text-base lg:text-lg text-muted-foreground leading-relaxed"
          >
            AiTouchSolutions helps businesses turn ideas, problems, and opportunities into modern
            software, AI, and digital products. Tell us what you need to build and we will discuss
            whether our team is a fit.
          </motion.p>

          <motion.div
            initial={{ opacity: 1, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.7 }}
            className="mt-10 flex flex-wrap gap-3"
          >
            <Link
              to="/contact"
              className="group inline-flex items-center gap-3 px-6 py-4 bg-teal text-ink rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:bg-teal-glow hover:shadow-[0_0_40px_-5px] hover:shadow-teal transition-all"
            >
              Start your project
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <Link
              to="/ai-solutions"
              className="inline-flex items-center gap-3 px-6 py-4 glass rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:bg-foreground/10"
            >
              Explore AI Solutions
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 px-6 py-4 border border-orange/40 text-orange rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:bg-orange hover:text-ink"
            >
              Talk to Jarvis
            </Link>
          </motion.div>
        </div>

        {/* scan line */}
        <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-teal to-transparent opacity-40 animate-pulse-glow" />
      </section>

      <section className="border-y border-border bg-ink py-12">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-6 px-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground md:grid-cols-4 lg:px-10">
          {["AI and automation", "Web and mobile apps", "Business software", "SaaS products"].map(
            (label) => (
              <p key={label} className="py-3">
                {label}
              </p>
            ),
          )}
        </div>
      </section>

      {/* SERVICES */}
      <section className="relative py-32 lg:py-44">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <Reveal>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-teal mb-6">
              / 01 — Capabilities
            </p>
            <div className="flex flex-col lg:flex-row justify-between items-start gap-10 mb-20">
              <h2 className="font-display font-bold text-5xl lg:text-7xl tracking-[-0.03em] leading-[0.95] max-w-3xl">
                A specialised lab for <span className="gradient-text">intelligent software</span>.
              </h2>
              <p className="max-w-md text-muted-foreground text-lg leading-relaxed">
                From neural architecture to enterprise SaaS, we design and ship the systems that
                power modern intelligent businesses.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
            {services.map((s, i) => (
              <Reveal key={s.n} delay={i}>
                <Link
                  to="/services/$serviceId"
                  params={{ serviceId: s.slug }}
                  className="group block bg-background p-10 lg:p-12 h-full hover:bg-ink-2 transition-colors duration-500 relative overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-teal/0 group-hover:bg-teal/10 blur-3xl transition-all duration-700" />
                  <div className="relative">
                    <p className="font-mono text-xs text-teal mb-8">{s.n}</p>
                    <h3 className="font-display text-2xl lg:text-3xl font-bold mb-4 tracking-tight">
                      {s.t}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed mb-8 text-sm">{s.d}</p>
                    <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-foreground inline-flex items-center gap-2 group-hover:text-teal transition-colors">
                      Explore service <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TECH MARQUEE */}
      <section className="relative py-32 border-y border-border bg-ink overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 mb-16">
          <Reveal>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-teal mb-6">
              / 02 — Stack
            </p>
            <h2 className="font-display font-bold text-5xl lg:text-7xl tracking-[-0.03em] max-w-3xl">
              Technologies selected for the project. <br />
              <span className="text-foreground/40">One integrated brain.</span>
            </h2>
          </Reveal>
        </div>
        <div className="space-y-6">
          {techCategories.map((cat, i) => (
            <div key={cat.label} className="overflow-hidden">
              <div
                className={`flex gap-8 whitespace-nowrap ${i % 2 === 0 ? "animate-marquee" : "animate-marquee"}`}
                style={{
                  animationDirection: i % 2 === 0 ? "normal" : "reverse",
                  animationDuration: `${30 + i * 4}s`,
                }}
              >
                {[...cat.items, ...cat.items, ...cat.items].map((it, idx) => (
                  <span
                    key={idx}
                    className="font-display text-3xl lg:text-5xl font-bold text-foreground/30 hover:text-teal transition-colors"
                  >
                    {it} <span className="text-foreground/10 mx-4">·</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 mt-16">
          <Link
            to="/technologies"
            className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] text-teal border-b border-teal/30 pb-1"
          >
            View full stack →
          </Link>
        </div>
      </section>

      {/* PORTFOLIO */}
      <section className="py-32 lg:py-44">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <Reveal>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-teal mb-6">
              / 03 — Selected work
            </p>
            <div className="flex flex-col lg:flex-row justify-between items-end gap-8 mb-20">
              <h2 className="font-display font-bold text-5xl lg:text-7xl tracking-[-0.03em] max-w-2xl leading-[0.95]">
                Built for ambitious teams worldwide.
              </h2>
              <Link
                to="/portfolio"
                className="text-[10px] font-mono uppercase tracking-[0.3em] text-teal border-b border-teal/30 pb-1"
              >
                View solution concepts →
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {projects.map((p, i) => (
              <Reveal key={i} delay={i} className={i === 0 ? "lg:col-span-8" : "lg:col-span-4"}>
                <Link
                  to="/portfolio"
                  className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl mb-5 relative bg-ink-2">
                    <img
                      src={p.img}
                      alt={p.t}
                      width={1280}
                      height={896}
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent opacity-60" />
                    <div className="absolute top-5 left-5">
                      <span className="px-3 py-1 bg-ink/60 backdrop-blur-md border border-border rounded-full text-[10px] font-mono uppercase tracking-widest text-teal">
                        {p.tag}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-display text-2xl lg:text-3xl font-bold mb-2 group-hover:text-teal transition-colors">
                    {p.t}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{p.d}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDER */}
      <section className="py-32 border-t border-border bg-ink relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-teal/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-orange/10 blur-[120px] rounded-full" />
        <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10">
          <Reveal>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-orange mb-6">
              / 04 — Founding vision
            </p>
            <p className="font-display text-3xl md:text-5xl lg:text-6xl leading-[1.1] tracking-[-0.02em] max-w-5xl">
              "We don't just write code. We architect{" "}
              <span className="gradient-text">intelligent ecosystems</span> where every human
              touchpoint is enhanced — building the bridge between human logic and machine
              intelligence."
            </p>
            <div className="mt-12 flex items-center gap-5">
              <div className="w-14 h-px bg-teal" />
              <div>
                <p className="font-display font-bold text-lg">Jon</p>
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground mt-1">
                  Founder · AiTouchSolutions
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 lg:py-44">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <Reveal>
            <div className="glass rounded-3xl p-12 lg:p-20 text-center relative overflow-hidden">
              <div className="absolute inset-0 grid-overlay opacity-20 pointer-events-none" />
              <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-teal mb-6">
                Ready when you are
              </p>
              <h2 className="font-display font-bold text-5xl lg:text-8xl tracking-[-0.03em] leading-[0.95] max-w-4xl mx-auto">
                Start the <span className="gradient-text">sequence</span>.
              </h2>
              <p className="mt-8 max-w-xl mx-auto text-muted-foreground text-lg">
                Fixed-price or hourly engagements. Let’s discuss the scope and delivery approach
                that fit your project.
              </p>
              <div className="mt-12 flex flex-wrap justify-center gap-3">
                <Link
                  to="/contact"
                  className="px-8 py-4 bg-teal text-ink rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:bg-teal-glow"
                >
                  Start your project →
                </Link>
                <Link
                  to="/pricing"
                  className="px-8 py-4 glass rounded-full text-xs font-bold uppercase tracking-[0.2em]"
                >
                  View pricing
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
