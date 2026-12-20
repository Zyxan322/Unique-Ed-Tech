import { ArrowRight, Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/components/app-link";
import { ApplyForm } from "@/components/apply-form";
import { ContactForm } from "@/components/contact-form";
import { CourseGrid } from "@/components/course-grid";
import { DailyActivitiesSection, FacultyDirectorySection } from "@/components/faculty-activities";
import { TiltCard } from "@/components/tilt-card";
import { SectionReveal } from "@/components/section-reveal";
import { ResponsiveImage } from "@/components/responsive-image";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { images, type pageDetails } from "@/lib/site-data";
import directorPhoto from "@/assets/Anees.webp?url";
import { useCmsPage } from "@/lib/use-cms-page";
import { ItCoursesOffers, type ItCourses } from "@/components/homepage-promotions";
import type { JsonValue } from "@/components/admin-json-editor";

type Detail = (typeof pageDetails)[string];
export function ContentPage({ detail, kind, itemTitle, cmsSlug }: { detail: Detail; kind: string; itemTitle?: string | undefined; cmsSlug?: string }) {
  const cms = useCmsPage(cmsSlug ?? kind);
  const hero = cms?.published as
    | { hero?: { enabled?: boolean; heading?: string; description?: string; kicker?: string; backgroundImage?: string } }
    | undefined;
  const heroData = hero?.hero;
  const title = itemTitle ?? detail.title;
  const isFaculty = kind === "faculty", isResources = kind === "resources", isUpdates = ["news", "events", "blog"].includes(kind), isApply = kind === "admissions" && itemTitle === "Apply";
  return <>
    <section hidden={heroData?.enabled === false} className="relative min-h-[72svh] overflow-hidden bg-primary text-primary-foreground"><ResponsiveImage src={heroData?.backgroundImage || detail.image} alt="" width={1024} height={683} sizes="100vw" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-[linear-gradient(90deg,oklch(0.2533_0.1309_275.55/.84),oklch(0.2533_0.1309_275.55/.24)_75%)]"/><div className="relative mx-auto flex min-h-[72svh] max-w-7xl items-end px-6 pb-20 pt-32"><div className="max-w-3xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-brand-gold">{heroData?.kicker || detail.kicker}</p><h1 className="mt-5 text-5xl font-extrabold leading-tight md:text-7xl">{heroData?.heading || title}</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-primary-foreground/85">{heroData?.description || detail.description}</p></div></div></section>
    {isApply ? <ApplyForm/> : kind === "contact" ? <ContactForm/> : isFaculty ? <FacultyDirectorySection config={cms?.published?.["facultyDirectory"]} /> : kind === "activities" ? <DailyActivitiesSection config={cms?.published?.["dailyActivities"]} /> : isResources ? <ResourcesContent config={cms?.published?.["resources"]} /> : isUpdates ? <UpdatesContent kind={kind} config={cms?.published?.["updates"]} /> : <>{kind === "about" && <DirectorMessage config={cms?.published?.["directorMessage"]} />}{!itemTitle && (kind === "programs" || kind === "academics") && <CourseGrid catalog={cms?.published?.["courseCatalog"] as JsonValue | undefined} />}{!itemTitle && kind === "programs" && <ItCoursesOffers config={cms?.published?.["it_courses"] as ItCourses | undefined} />}<StandardContent kind={kind} itemTitle={itemTitle} published={cms?.published}/></>}
  </>;
}

function DirectorMessage({ config }: { config?: unknown }) {
  const content = config && typeof config === "object" && !Array.isArray(config)
    ? config as Record<string, unknown>
    : {};
  const text = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;
  const paragraphs = Array.isArray(content["paragraphs"])
    ? content["paragraphs"].filter((item): item is string => typeof item === "string")
    : [
      "Every child has the potential to ask bold questions, discover new strengths and shape a better future. Our responsibility is to nurture that potential with care, high expectations and learning connected to life.",
      "At Unique EdTech, we bring strong academic foundations together with technology, creativity and character. We want every student to leave our classrooms curious, confident and ready to contribute with purpose.",
      "Thank you for trusting us with your child's learning journey.",
    ];
  return <section hidden={content["enabled"] === false} className="border-y border-border/70 bg-brand-soft/40 py-20 md:py-28 backdrop-blur-[2px]"><div className="mx-auto grid max-w-7xl items-center gap-10 px-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-16"><div className="mx-auto w-full max-w-sm"><ResponsiveImage src={text(content["image"], directorPhoto)} alt={text(content["imageAlt"], "Anees, Director of Unique EdTech")} width={768} height={960} sizes="(min-width: 768px) 384px, 100vw" loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover object-top shadow-lg"/></div><div><p className="text-xs font-bold uppercase tracking-[.2em] text-brand-red">{text(content["eyebrow"], "Leadership")}</p><h2 className="mt-4 text-4xl font-extrabold md:text-5xl">{text(content["heading"], "A message from our Director")}</h2><blockquote className="mt-6 space-y-4 text-base leading-8 text-muted-foreground md:text-lg">{paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 20)}`}>{paragraph}</p>)}</blockquote><div className="mt-8 border-l-2 border-brand-red pl-4"><p className="font-bold text-foreground">{text(content["name"], "Anees")}</p><p className="mt-1 text-sm text-muted-foreground">{text(content["designation"], "Director, Unique EdTech · DM Chapter G, Magnolia")}</p></div></div></div></section>;
}

function StandardContent({ kind, itemTitle, published }: { kind: string; itemTitle?: string | undefined; published?: Record<string, unknown> | undefined }) {
  const standard = published?.["standardContent"] && typeof published["standardContent"] === "object" && !Array.isArray(published["standardContent"])
    ? published["standardContent"] as Record<string, unknown>
    : {};
  const introduction = published?.["introduction"] && typeof published["introduction"] === "object" && !Array.isArray(published["introduction"])
    ? published["introduction"] as Record<string, unknown>
    : {};
  const text = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;
  const defaultTitles = itemTitle
    ? ["Learning objectives", "Curriculum overview", "Learning activities", "Technology integration", "Skills development", "Student experience"]
    : kind === "about"
      ? ["Our Story", "Our Vision", "Our Mission", "Our Philosophy", "Learning Approach", "Student Development"]
      : kind === "admissions"
        ? ["01 Explore", "02 Apply", "03 Visit", "04 Assessment", "05 Enrollment"]
        : ["Purposeful learning", "Designed for participation", "Progress with confidence", "Connected experiences"];
  const rawCards = Array.isArray(standard["cards"])
    ? standard["cards"]
    : Array.isArray(published?.["cards"])
      ? published["cards"]
      : defaultTitles.map((title) => ({ title, description: "Students build understanding through clear instruction, guided practice, active inquiry and purposeful reflection." }));
  const cards = rawCards.filter((card): card is Record<string, unknown> =>
    !!card && typeof card === "object" && !Array.isArray(card) && card["enabled"] !== false,
  );
  const points = Array.isArray(standard["learningPoints"])
    ? standard["learningPoints"].filter((point): point is string => typeof point === "string")
    : ["Clear learning intentions", "Active student participation", "Feedback that supports progress", "Age-appropriate digital tools"];
  const faqs = Array.isArray(standard["faqs"])
    ? standard["faqs"].filter((faq): faq is Record<string, unknown> => !!faq && typeof faq === "object" && !Array.isArray(faq) && faq["enabled"] !== false)
    : [
      { question: "How is learning assessed?", answer: "Detailed guidance is shared with families by the school. Contact the chapter for current, level-specific information." },
      { question: "How is technology used?", answer: "Technology is used thoughtfully to support understanding, creativity and responsible participation." },
      { question: "How can families support learning?", answer: "Families can stay connected with teachers and encourage regular reading, curiosity and reflection." },
    ];
  const hasCards = Array.isArray(standard["cards"]) || Array.isArray(published?.["cards"]);

  return (
    <>
      <section hidden={standard["cardsEnabled"] === false} className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionReveal>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-brand-red">{text(standard["eyebrow"], "The experience")}</p>
            <h2 className="mt-4 max-w-3xl text-4xl font-extrabold md:text-6xl">
              {text(introduction["heading"], "A thoughtful environment for meaningful growth.")}
            </h2>
            {typeof introduction["description"] === "string" && <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{introduction["description"]}</p>}
          </SectionReveal>
          {(!hasCards || cards.length > 0) && (
            <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {cards.map((card, index) => {
                const title = text(card["title"], defaultTitles[index] ?? "Learning");
                const image = typeof card["image"] === "string" ? card["image"] : "";
                return (
                  <SectionReveal key={`${title}-${index}`}>
                    <TiltCard className="min-h-56 overflow-hidden rounded-2xl border border-border/80 bg-background/92 p-0">
                      {image && <img src={image} alt="" className="aspect-[16/9] w-full object-cover" />}
                      <div className="p-7">
                        <span className="text-sm font-bold text-brand-gold">{String(index + 1).padStart(2, "0")}</span>
                        <h3 className="mt-8 text-xl font-bold">{title}</h3>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">{text(card["description"], "Students build understanding through clear instruction, guided practice, active inquiry and purposeful reflection.")}</p>
                      </div>
                    </TiltCard>
                  </SectionReveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <section hidden={standard["learningEnabled"] === false} className="border-y border-border/60 bg-brand-soft/40 py-24 backdrop-blur-[2px]">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-2">
          <ResponsiveImage
            src={text(standard["learningImage"], kind.includes("program") ? images.coding : images.classroom)}
            alt={text(standard["learningImageAlt"], "Learning in action")}
            width={1024}
            height={683}
            sizes="(min-width: 1024px) 50vw, 100vw"
            loading="lazy"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-md"
          />
          <div className="self-center">
            <h2 className="text-4xl font-extrabold">{text(standard["learningHeading"], "Learning that connects.")}</h2>
            <p className="mt-5 text-lg leading-8 text-muted-foreground">{text(standard["learningDescription"], "The classroom experience brings together subject knowledge, creativity, communication and responsible technology use.")}</p>
            <ul className="mt-7 space-y-4">
              {points.map((point, index) => <li key={`${point}-${index}`} className="flex gap-3"><Check className="text-brand-red" />{point}</li>)}
            </ul>
          </div>
        </div>
      </section>
      {itemTitle && (
        <section hidden={standard["faqEnabled"] === false} className="py-24">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="text-4xl font-extrabold">{text(standard["faqHeading"], "Frequently asked questions")}</h2>
            <Accordion type="single" collapsible className="mt-8">
              {faqs.map((faq, index) => {
                const question = text(faq["question"], `Question ${index + 1}`);
                return (
                  <AccordionItem key={`${question}-${index}`} value={`q-${index}`}>
                    <AccordionTrigger className="text-left text-base">{question}</AccordionTrigger>
                    <AccordionContent className="leading-6 text-muted-foreground">{text(faq["answer"], "")}</AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
            <Button asChild variant="premium" size="xl" className="mt-10">
              <AppLink href={text(standard["ctaHref"], "/admissions/apply")}>{text(standard["ctaText"], "Apply now")} <ArrowRight /></AppLink>
            </Button>
          </div>
        </section>
      )}
    </>
  );
}

function ResourcesContent({ config }: { config?: unknown }) {
  const content = config && typeof config === "object" && !Array.isArray(config)
    ? config as { enabled?: boolean; heading?: unknown; description?: unknown; items?: unknown }
    : {};
  const text = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;
  const items = Array.isArray(content.items) ? content.items.filter((item): item is Record<string, unknown> => !!item && typeof item === "object" && !Array.isArray(item)) : [];
  const visibleItems = items.length ? items.filter((item) => item["enabled"] !== false) : ["Academic Calendar", "School Policies", "Admission Information", "Downloads", "Parent Resources", "Student Resources", "Forms"].map((title) => ({ title, description: "Email the school office to request this resource.", href: `mailto:uniquedmchapter@gmail.com?subject=${encodeURIComponent(`Request: ${title}`)}`, ctaText: "Request by email" }));
  return <section className="py-24"><div className="mx-auto max-w-7xl px-6"><SectionReveal><h2 className="text-4xl font-extrabold">{text(content.heading, "Family & student resources.")}</h2><p className="mt-4 max-w-2xl text-muted-foreground">{text(content.description, "Request the latest school documents from the office. The school can confirm current versions and availability.")}</p></SectionReveal><div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{visibleItems.map((item, index) => {const title=text(item.title,"Resource");return <TiltCard key={`${title}-${index}`} className="rounded-xl border border-border/80 bg-background/92 p-6"><h3 className="text-lg font-bold">{title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{text(item.description,"")}</p><Button asChild variant="premiumOutline" className="mt-8"><a href={text(item.href,"/contact")}><Mail/>{text(item.ctaText,"Request by email")}</a></Button></TiltCard>;})}</div></div></section>;
}
function UpdatesContent({ kind, config }: { kind: string; config?: unknown }){const category=kind === "events" ? "Events" : kind === "blog" ? "Journal" : "News"; const content = config as { heading?: string; description?: string; ctaText?: string; ctaHref?: string } | undefined; return <section className="py-24"><div className="mx-auto max-w-3xl px-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-brand-red">{category}</p><h2 className="mt-4 text-4xl font-extrabold">{content?.heading || "Updates will appear here when confirmed."}</h2><p className="mt-5 text-lg leading-8 text-muted-foreground">{content?.description || `For current ${category.toLowerCase()} information, contact the school office directly.`}</p><Button asChild variant="premium" size="xl" className="mt-8"><AppLink href={content?.ctaHref || "/contact"}>{content?.ctaText || "Contact the school"} <ArrowRight/></AppLink></Button></div></section>}