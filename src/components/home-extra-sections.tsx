import { useState, type CSSProperties } from "react";
import { ArrowRight, BookOpenCheck, Clock3, HeartHandshake, MessageCircle, Play, Youtube, MapPin, Navigation } from "lucide-react";
import { AppLink } from "@/components/app-link";
import { Button } from "@/components/ui/button";
import { SectionReveal, StaggerHeading } from "@/components/section-reveal";
import { TiltCard } from "@/components/tilt-card";

const CHANNEL = "https://www.youtube.com/@DMChapter/videos";
const videos = ["_d0Dh5rIRAk", "HFeELMDvsGI", "96rhzLAIooo", "ip7wsClCAYY", "A9iYlDOtkoA", "hPaniDPQ9vQ"];
const dark = { background: "var(--footer)" };
type ContentObject = Record<string, unknown>;
const objectValue = (value: unknown): ContentObject =>
  value && typeof value === "object" && !Array.isArray(value) ? value as ContentObject : {};
const stringValue = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;

export function YouTubeSection({ config = {}, style }: { config?: ContentObject; style?: CSSProperties }) {
  const items = Array.isArray(config["videos"]) ? config["videos"].filter((item): item is string => typeof item === "string" && item.length > 0) : videos;
  const [active, setActive] = useState(videos[0]!);
  const [playing, setPlaying] = useState(false);
  const activeVideo = items.includes(active) ? active : items[0] ?? videos[0]!;
  const channel = stringValue(config["channel"], CHANNEL);
  return (
    <section hidden={config["enabled"] === false} id="youtube" style={{ ...dark, ...style }} className="fog-section relative overflow-hidden py-24 text-primary-foreground md:py-32">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-10 size-[28rem] rounded-full bg-brand-red/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-40 bottom-0 size-[28rem] rounded-full bg-primary/40 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-6">
        <SectionReveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-brand-gold">{stringValue(config["eyebrow"], "On YouTube · @DMChapter")}</p>
              <StaggerHeading text={stringValue(config["heading"], "Watch Life at Unique EdTech")} className="section-title text-primary-foreground" />
              <p className="mt-5 max-w-2xl text-lg leading-8 text-primary-foreground/70">{stringValue(config["description"], "Celebrations, classroom moments, events and student achievements — straight from our official channel.")}</p>
            </div>
            <Button asChild variant="hero" size="xl"><a href={`${channel}?sub_confirmation=1`} target="_blank" rel="noopener noreferrer"><Youtube /> {stringValue(config["subscribeLabel"], "Subscribe")}</a></Button>
          </div>
        </SectionReveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <SectionReveal direction="scale">
            <div className="overflow-hidden rounded-2xl border border-primary-foreground/15 shadow-2xl">
              {playing ? (
                <iframe key={activeVideo} className="aspect-video w-full" src={`https://www.youtube-nocookie.com/embed/${activeVideo}?rel=0&autoplay=1`} title="Unique EdTech video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              ) : (
                <button type="button" onClick={() => setPlaying(true)} aria-label="Play featured Unique EdTech video" className="group relative block aspect-video w-full overflow-hidden bg-black text-left">
                  <img src={`https://i.ytimg.com/vi/${activeVideo}/hqdefault.jpg`} alt="Unique EdTech featured video" loading="lazy" decoding="async" width={480} height={360} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 grid place-items-center bg-foreground/25 transition-colors group-hover:bg-foreground/15">
                    <span className="grid size-16 place-items-center rounded-full bg-brand-red text-primary-foreground shadow-2xl transition-transform duration-300 group-hover:scale-110">
                      <Play className="size-7 translate-x-0.5 fill-current" />
                    </span>
                  </span>
                </button>
              )}
            </div>
          </SectionReveal>
          <div className="grid grid-cols-2 gap-4 content-start">
            {items.map((id, i) => (
              <SectionReveal key={id} delay={i * 80}>
                <TiltCard className={`overflow-hidden rounded-xl border bg-primary-foreground/5 ${id === active ? "border-brand-gold" : "border-primary-foreground/15"}`}>
                  <button type="button" onClick={() => { setActive(id); setPlaying(true); }} aria-label={`Play video ${i + 1}`} className="card-media relative block w-full">
                    <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt={`Unique EdTech video ${i + 1}`} loading="lazy" decoding="async" width={480} height={360} className="aspect-video w-full object-cover" />
                    <span className="absolute inset-0 grid place-items-center bg-foreground/25"><span className="grid size-10 place-items-center rounded-full bg-brand-red text-primary-foreground shadow-lg"><Play className="size-4 fill-current" /></span></span>
                  </button>
                </TiltCard>
              </SectionReveal>
            ))}
          </div>
        </div>
        <a href={channel} target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex items-center gap-2 font-bold text-brand-gold hover:underline">{stringValue(config["viewAllLabel"], "View all videos on YouTube")} <ArrowRight className="size-4" /></a>
      </div>
    </section>
  );
}

export function ParentPartnershipSection({ config = {}, style }: { config?: ContentObject; style?: CSSProperties }) {
  const defaultItems = [
    [HeartHandshake, "Parent partnership", "Regular communication keeps families involved in every stage of learning."],
    [BookOpenCheck, "Progress you can see", "Clear feedback on academic growth, skills and personal development."],
    [Clock3, "A structured day", "Balanced routines of lessons, activities, technology and reflection."],
    [MessageCircle, "Always reachable", "Talk to us on WhatsApp at 0300 4140855 or email uniquedmchapter@gmail.com."],
  ] as const;
  const configuredItems = Array.isArray(config["items"]) ? config["items"].map(objectValue) : [];
  const itemValues = (configuredItems.length ? configuredItems : defaultItems.map(([, title, description]) => ({ title, description, enabled: true }))).filter((item) => item["enabled"] !== false);
  return (
    <section hidden={config["enabled"] === false} style={style} className="fog-section relative overflow-hidden bg-brand-soft/55 py-24 md:py-32">
      <div className="relative mx-auto max-w-7xl px-6">
        <SectionReveal>
          <p className="eyebrow">{stringValue(config["eyebrow"], "For families")}</p>
          <StaggerHeading text={stringValue(config["heading"], "Parents' Dream Is Our Responsibility")} className="section-title" />
        </SectionReveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {itemValues.map((item, i) => {
            const Icon = defaultItems[i % defaultItems.length]?.[0] ?? HeartHandshake;
            const title = stringValue(item.title, "");
            const text = stringValue(item.description, "");
            return (
            <SectionReveal key={`${title}-${i}`} delay={i * 100}>
              <TiltCard className="h-full rounded-2xl border border-white/80 bg-white/80 p-7 backdrop-blur-md shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
                <div className="card-icon mb-10 grid size-12 place-items-center rounded-xl bg-brand-red text-primary-foreground"><Icon /></div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
              </TiltCard>
            </SectionReveal>
          );})}
        </div>
        <SectionReveal delay={200}><Button asChild variant="premiumOutline" size="xl" className="mt-12"><AppLink href={stringValue(config["ctaHref"], "/contact")}>{stringValue(config["ctaText"], "Contact us")} <ArrowRight /></AppLink></Button></SectionReveal>
      </div>
    </section>
  );
}

const MAP_QUERY = "Unique School System DM Chapter G Magnolia Gujranwala";
export function LocationSection({ config = {}, style }: { config?: ContentObject; style?: CSSProperties }) {
  const query = stringValue(config["mapQuery"], MAP_QUERY);
  const q = encodeURIComponent(query);
  return (
    <section hidden={config["enabled"] === false} style={style} className="fog-section py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-[.9fr_1.1fr]">
        <SectionReveal direction="right">
          <p className="eyebrow">{stringValue(config["eyebrow"], "Find us")}</p>
          <StaggerHeading text={stringValue(config["heading"], "In the Heart of Gujranwala")} className="section-title" />
          <p className="section-copy">{stringValue(config["description"], "Visit Unique School System & Science Academy, DM Chapter G, Magnolia — easy to reach and ready to welcome your family.")}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="premium" size="xl"><a href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noreferrer"><Navigation /> Get directions</a></Button>
            <Button asChild variant="premiumOutline" size="xl"><a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer"><MapPin /> Open in Maps</a></Button>
          </div>
        </SectionReveal>
        <SectionReveal direction="scale">
          <div className="overflow-hidden rounded-2xl border border-border shadow-xl">
            <iframe title="Unique EdTech DM Chapter G, Magnolia location map" src={`https://www.google.com/maps?q=${q}&output=embed`} className="aspect-[4/3] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
