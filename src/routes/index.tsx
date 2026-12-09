import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { AppLink } from "@/components/app-link";
import { HomepageSections } from "@/components/homepage-sections";
import { SplitCharHeading } from "@/components/section-reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Unique EdTech | DM Chapter G, Magnolia" },
    { name: "description", content: "Unique EdTech provides a modern learning environment combining academic excellence, technology, creativity, STEM and future-ready education." },
    { property: "og:title", content: "Unique EdTech | DM Chapter G, Magnolia" },
    { property: "og:description", content: "A modern learning environment combining academic excellence, technology, creativity, STEM and future-ready education." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [
    { rel: "canonical", href: "/" },
    { rel: "preload", href: "/hero-poster.webp", as: "image", type: "image/webp" },
  ], scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "EducationalOrganization", name: "Unique EdTech — DM Chapter G, Magnolia", telephone: "+923004140855", email: "uniquedmchapter@gmail.com" }) }] }),
  component: HomePage,
});

function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = heroRef.current; if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let lastP = -1;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / el.offsetHeight));
      const rounded = Math.round(p * 1000) / 1000;
      if (rounded !== lastP) {
        lastP = rounded;
        el.style.setProperty("--hero-p", rounded.toFixed(3));
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  // Pause hero video when off-screen to free CPU/GPU during scrolling
  useEffect(() => {
    const heroEl = heroRef.current;
    const videoEl = videoRef.current;
    if (!heroEl || !videoEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {
            // Autoplay policy fallback handled gracefully
          });
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  return <>
    <section ref={heroRef} className="hero-3d relative h-[100svh] min-h-[680px] overflow-hidden bg-primary text-hero-foreground">
      {/* Background Video Layer */}
      <div className="hero-layer-bg absolute inset-0">
        <video
          ref={videoRef}
          src="/hero-video.mp4"
          poster="/hero-poster.webp"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      <div aria-hidden className="hero-particles pointer-events-none absolute inset-0">{Array.from({ length: 14 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${i * -1.3}s`, width: 4 + (i % 4) * 3, height: 4 + (i % 4) * 3 }} />)}</div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,oklch(0.2_0.06_285/.85)_0%,oklch(0.2_0.06_285/.52)_45%,oklch(0.2_0.06_285/.35)_100%)] pointer-events-none" />

      {/* Hero Content */}
      <div className="hero-layer-fg relative mx-auto flex h-full max-w-7xl items-center px-6 pt-20">
        <div className="max-w-3xl">
          <p className="reveal-up mb-5 text-xs font-bold uppercase tracking-[.22em] text-brand-gold">Unique EdTech · DM Chapter G, Magnolia</p>
          <p className="reveal-up mb-4 text-sm font-semibold uppercase tracking-[.18em] text-primary-foreground/80" style={{ animationDelay: "80ms" }}>Where Learning Becomes Limitless</p>
          <SplitCharHeading text="Welcome to Unique EdTech." className="text-4xl font-extrabold leading-[1.06] sm:text-5xl md:text-7xl lg:text-[82px]" baseDelay={120} />
          <p className="reveal-up mt-7 max-w-2xl text-base leading-7 text-primary-foreground/90 md:text-lg" style={{ animationDelay: "230ms" }}>
            A premier campus where academic excellence, future-ready technology, STEM, and character development flourish together.
          </p>
          <div className="reveal-up mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "310ms" }}>
            <Button asChild variant="hero" size="xl"><AppLink href="/academics">Explore academics <ArrowRight /></AppLink></Button>
            <Button asChild variant="heroOutline" size="xl"><AppLink href="/admissions/apply">Apply now <ArrowRight /></AppLink></Button>
          </div>
          <div className="reveal-up mt-7 flex items-center gap-3" style={{ animationDelay: "390ms" }} aria-label="Official social media and contact links">
            <a
              href="https://www.youtube.com/@DMChapter"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Unique EdTech on YouTube"
              title="YouTube — @DMChapter"
              className="grid size-10 place-items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-brand-gold hover:bg-primary-foreground/20 hover:text-brand-gold"
            >
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
              </svg>
            </a>
            <a
              href="https://wa.me/923004140855"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Unique EdTech on WhatsApp"
              title="WhatsApp"
              className="grid size-10 place-items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-brand-gold hover:bg-primary-foreground/20 hover:text-brand-gold"
            >
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.5-.1-1-.3-1.8-.6-3.1-1.3-5.1-4.5-5.3-4.7-.1-.2-1.3-1.7-1.3-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.3.7.9 2.2 1 2.4.1.2.1.4 0 .6-.1.2-.2.3-.4.5l-.5.6c-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2.1 1c.3.1.5.2.5.4.1.2.1.9-.1 1.6Z" />
              </svg>
            </a>
            <a
              href="https://www.uniqueschool.edu.pk"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Unique School System Head Office Website"
              title="Head Office Website"
              className="grid size-10 place-items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-brand-gold hover:bg-primary-foreground/20 hover:text-brand-gold"
            >
              <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </a>
            <a
              href="mailto:uniquedmchapter@gmail.com"
              aria-label="Email Unique EdTech"
              title="Email — uniquedmchapter@gmail.com"
              className="grid size-10 place-items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-brand-gold hover:bg-primary-foreground/20 hover:text-brand-gold"
            >
              <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="hero-layer-float absolute right-8 top-36 hidden gap-3 lg:flex">
        <span className="rounded-lg border border-primary-foreground/25 bg-primary-foreground/10 px-4 py-3 text-xs font-semibold backdrop-blur-md">Future-Ready Learning</span>
        <span className="rounded-lg border border-primary-foreground/25 bg-primary-foreground/10 px-4 py-3 text-xs font-semibold backdrop-blur-md">STEM + Technology</span>
      </div>
    </section>

    <HomepageSections />
  </>;
}