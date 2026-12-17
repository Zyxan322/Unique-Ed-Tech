import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Instagram } from "lucide-react";
import { useEffect, useRef } from "react";
import { AppLink } from "@/components/app-link";
import { HomepageSections } from "@/components/homepage-sections";
import { SplitCharHeading } from "@/components/section-reveal";
import { Button } from "@/components/ui/button";
import heroPoster from "@/assets/hero-poster.webp";
import heroVideo from "@/assets/hero-video.mp4?url";
import { useCmsPage } from "@/lib/use-cms-page";
import { HomepagePromotions } from "@/components/homepage-promotions";
import { ItCoursesPopup } from "@/components/it-courses-popup";
import { useCmsSettings } from "@/lib/use-cms-settings";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Unique EdTech | DM Chapter G, Magnolia" },
    { name: "description", content: "Unique EdTech provides a modern learning environment combining academic excellence, technology, creativity, STEM and future-ready education." },
    { property: "og:title", content: "Unique EdTech | DM Chapter G, Magnolia" },
    { property: "og:description", content: "A modern learning environment combining academic excellence, technology, creativity, STEM and future-ready education." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [
    { rel: "canonical", href: "/" },
    { rel: "preload", href: heroPoster, as: "image", type: "image/webp", fetchPriority: "high" },
  ], scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "EducationalOrganization", name: "Unique EdTech — DM Chapter G, Magnolia", telephone: "+923004140855", email: "uniquedmchapter@gmail.com" }) }] }),
  component: HomePage,
});

function HomePage() {
  const cms = useCmsPage("home");
  const siteSettings = useCmsSettings();
  const socialLinks = siteSettings.footer?.socialLinks ?? [];
  const contactSettings = siteSettings.contact ?? {};
  const hero = cms?.published?.["hero"] as
    | { enabled?: boolean; eyebrow?: string; heading?: string; subtitle?: string; description?: string; ctaText?: string; ctaHref?: string; secondaryCtaText?: string; secondaryCtaHref?: string; backgroundImage?: string; videoEnabled?: boolean; highlights?: string[] }
    | undefined;
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || window.matchMedia("(max-width: 768px), (prefers-reduced-motion: reduce)").matches) return;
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

  // Start the large background video after the poster has had time to paint.
  useEffect(() => {
    const heroEl = heroRef.current;
    const videoEl = videoRef.current;
    if (!heroEl || !videoEl || hero?.videoEnabled === false) return;
    if (window.matchMedia("(max-width: 767px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ("connection" in navigator) {
      const connection = (navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }).connection;
      if (connection?.saveData || (connection?.effectiveType && connection.effectiveType !== "4g")) return;
    }

    let startTimer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!videoEl.src && !startTimer) {
            startTimer = window.setTimeout(() => {
              startTimer = 0;
              videoEl.src = heroVideo;
              videoEl.play().catch(() => {
                // Autoplay policy fallback handled gracefully
              });
            }, 1800);
          } else if (videoEl.src) {
            videoEl.play().catch(() => {
              // Autoplay policy fallback handled gracefully
            });
          }
        } else {
          window.clearTimeout(startTimer);
          startTimer = 0;
          videoEl.pause();
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(heroEl);
    return () => {
      window.clearTimeout(startTimer);
      observer.disconnect();
    };
  }, [hero?.videoEnabled]);

  return <>
    <section hidden={hero?.enabled === false} ref={heroRef} className="hero-3d relative h-[100svh] min-h-[680px] overflow-hidden bg-primary text-hero-foreground">
      {/* Background Video Layer */}
      <div className="hero-layer-bg absolute inset-0">
        {hero?.backgroundImage && (
          <img
            src={hero.backgroundImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            decoding="async"
          />
        )}
        <video
          ref={videoRef}
          poster={hero?.backgroundImage || heroPoster}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 h-full w-full object-cover"
          hidden={hero?.videoEnabled === false}
        />
      </div>

      <div aria-hidden className="hero-particles pointer-events-none absolute inset-0">{Array.from({ length: 14 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${i * -1.3}s`, width: 4 + (i % 4) * 3, height: 4 + (i % 4) * 3 }} />)}</div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,oklch(0.2_0.06_285/.85)_0%,oklch(0.2_0.06_285/.52)_45%,oklch(0.2_0.06_285/.35)_100%)] pointer-events-none" />

      {/* Hero Content */}
      <div className="hero-layer-fg relative mx-auto flex h-full max-w-7xl items-center px-6 pt-20">
        <div className="max-w-3xl pr-24 xl:pr-0">
          <p className="reveal-up mb-5 text-xs font-bold uppercase tracking-[.22em] text-brand-gold">{hero?.eyebrow || "Unique EdTech · DM Chapter G, Magnolia"}</p>
          <p className="reveal-up mb-4 text-sm font-semibold uppercase tracking-[.18em] text-primary-foreground/80" style={{ animationDelay: "80ms" }}>{hero?.subtitle || "Where Learning Becomes Limitless"}</p>
          <SplitCharHeading text={hero?.heading || "Welcome to Unique EdTech."} className="text-4xl font-extrabold leading-[1.06] sm:text-5xl md:text-7xl lg:text-[82px]" baseDelay={120} />
          <p className="reveal-up mt-7 max-w-2xl text-base leading-7 text-primary-foreground/90 md:text-lg" style={{ animationDelay: "230ms" }}>
            {hero?.description || "A premier campus where academic excellence, future-ready technology, STEM, and character development flourish together."}
          </p>
          <div className="reveal-up mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "310ms" }}>
            <Button asChild variant="hero" size="xl"><AppLink href={hero?.ctaHref || "/academics"}>{hero?.ctaText || "Explore academics"} <ArrowRight /></AppLink></Button>
            <Button asChild variant="heroOutline" size="xl"><AppLink href={hero?.secondaryCtaHref || "/admissions/apply"}>{hero?.secondaryCtaText || "Apply now"} <ArrowRight /></AppLink></Button>
          </div>
          <div className="hero-layer-float mt-7 flex flex-wrap gap-3">
            {(hero?.highlights?.length ? hero.highlights : ["Future-Ready Learning", "STEM + Technology"]).map((highlight, index) => <span key={`${highlight}-${index}`} className="rounded-lg border border-primary-foreground/25 bg-primary-foreground/10 px-4 py-3 text-xs font-semibold backdrop-blur-md">{highlight}</span>)}
          </div>
          <div className="absolute right-20 top-28 z-20 flex flex-col gap-2 sm:gap-3 lg:top-56 xl:right-6" role="group" aria-label="Official social media and contact links">
            <a
              href={socialLinks[0]?.href || "https://www.youtube.com/@DMChapter"}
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
              href={socialLinks[1]?.href || `https://wa.me/${contactSettings.whatsappNumber || "923004140855"}`}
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
              href={socialLinks[2]?.href || "https://www.facebook.com/dmchapter"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Unique EdTech on Facebook"
              title="Facebook"
              className="grid size-10 place-items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-brand-gold hover:bg-primary-foreground/20 hover:text-brand-gold"
            >
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.4v3.2h2.7V22h3.4Z" />
              </svg>
            </a>
            <a
              href={socialLinks[3]?.href || "https://www.instagram.com/unqiueedtech/"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Unique EdTech on Instagram"
              title="Instagram"
              className="grid size-9 place-items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-brand-gold hover:bg-primary-foreground/20 hover:text-brand-gold sm:size-10"
            >
              <Instagram className="size-4" aria-hidden="true" />
            </a>
            <a
              href={`mailto:${contactSettings.email || "uniquedmchapter@gmail.com"}`}
              aria-label="Email Unique EdTech"
              title={`Email — ${contactSettings.email || "uniquedmchapter@gmail.com"}`}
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

    </section>

    <HomepagePromotions published={cms?.published ?? {}} />
    <HomepageSections published={cms?.published ?? {}} sectionOrder={cms?.sectionOrder} />
    <ItCoursesPopup />
  </>;
}