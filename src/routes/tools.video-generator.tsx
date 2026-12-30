import { createFileRoute, Link } from "@tanstack/react-router";
import { createSeo } from "@/lib/seo";

const studioUrl = "/studio/video-generator.html";

export const Route = createFileRoute("/tools/video-generator")({
  head: () => createSeo({
    title: "Free Online Video Generator – 2D & 3D Animation | AiTouchSolutions",
    description: "Turn a story into stylized 2D or 3D animation in your browser. Edit scenes, add subtitles and your own narration, and export MP4 or WebM without video credits.",
    path: "/tools/video-generator",
    keywords: ["free video generator", "2D animation maker", "3D animation maker", "story to video", "browser video editor"],
  }),
  component: VideoGeneratorPage,
});

function VideoGeneratorPage() {
  return (
    <>
      <section className="mx-auto max-w-[1400px] px-6 pb-12 pt-32 lg:px-10 lg:pt-40">
        <Link to="/tools" className="text-sm font-bold text-teal">← All tools</Link>
        <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-teal">AI Touch Story Studio</p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight md:text-6xl">Free online video generator</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">Create animated stories with a text prompt in English, Urdu or Roman Urdu. Plan custom shots, choose a 2D cartoon or stylized 3D look, add captions and import your own audio. Rendering uses your device, not a paid video-generation API.</p>
        <a href={studioUrl} className="mt-7 inline-flex rounded-lg bg-teal px-5 py-3 font-bold text-ink">Open full-screen editor</a>
        <p className="mt-3 text-sm text-muted-foreground">For the best export experience use a recent desktop Chrome or Edge browser. MP4 and WebM availability depend on the device and supported codecs.</p>
      </section>
      <section aria-label="Video generation studio" className="mx-auto max-w-[1500px] px-3 pb-16 lg:px-10">
        <iframe src={studioUrl} title="AI Touch Story Studio video generator" className="h-[88vh] min-h-[720px] w-full rounded-xl border border-border bg-ink" loading="lazy" allowFullScreen />
      </section>
      <section className="mx-auto grid max-w-[1200px] gap-10 px-6 pb-24 md:grid-cols-2 lg:px-10">
        <div><h2 className="font-display text-3xl font-bold">How to make a video</h2><ol className="mt-4 list-decimal space-y-3 pl-5 text-muted-foreground"><li>Enter a short story. Use separate sentences for different shots.</li><li>Choose 2D or 3D, aspect ratio, duration and resolution.</li><li>Generate the scenes and adjust the characters, camera or captions.</li><li>Import your own permitted audio recordings if desired and export the video.</li></ol></div>
        <div><h2 className="font-display text-3xl font-bold">What the free engine can do</h2><p className="mt-4 text-muted-foreground">This is a procedural animation engine with a local text director. It generates stylized shapes and movement, not arbitrary photorealistic footage. It does not use a server-side neural video model or provider credits. Export time and maximum practical duration depend on your device. Prompts, recordings and projects stay in your browser; save a project before clearing browser data.</p></div>
      </section>
    </>
  );
}
