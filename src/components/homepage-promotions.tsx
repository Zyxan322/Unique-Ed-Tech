import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { AppLink } from "@/components/app-link";
import { Button } from "@/components/ui/button";
import { ResponsiveImage } from "@/components/responsive-image";
import codingImage from "@/assets/hero-coding-1024.webp";
import creativeImage from "@/assets/hero-creative-1024.webp";
import classroomImage from "@/assets/hero-tech-classroom-1024.webp";
import roboticsImage from "@/assets/hero-robotics-1024.webp";

type AnnouncementTicker = {
  enabled?: boolean;
  label?: string;
  speed?: number;
  announcements?: string[];
};

type ItCourse = {
  enabled?: boolean;
  title: string;
  description: string;
  image?: string;
  badge?: string;
  originalFee?: string;
  discountedFee?: string;
  discountLabel?: string;
  ctaText?: string;
  ctaHref?: string;
  detailsHref?: string;
};

export type ItCourses = {
  enabled?: boolean;
  heading?: string;
  subtitle?: string;
  autoplay?: boolean;
  interval?: number;
  courses?: ItCourse[];
};

const defaultTicker: AnnouncementTicker = {
  enabled: true,
  label: "ANNOUNCEMENTS",
  speed: 36,
  announcements: [
    "Shaping Bright Futures Through Quality Education.",
    "Admissions Open – Join Unique School System.",
    "Empowering Students With Knowledge, Skills & Confidence.",
    "Excellence in Education, Innovation in Learning.",
  ],
};

const defaultCourses: ItCourses = {
  enabled: true,
  heading: "Upgrade Your Skills. Shape Your Future.",
  subtitle: "Explore professional IT courses with exclusive admission offers and take your first step towards a successful digital career.",
  autoplay: true,
  interval: 5000,
  courses: [
    { enabled: true, title: "Web Development", description: "Build modern, responsive websites and practical digital products.", image: codingImage, badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" },
    { enabled: true, title: "Graphic Design & UI/UX", description: "Create engaging visual identities and intuitive user experiences.", image: creativeImage, badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" },
    { enabled: true, title: "Digital Marketing", description: "Learn practical strategies for content, campaigns and online growth.", image: classroomImage, badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" },
    { enabled: true, title: "Python & Artificial Intelligence", description: "Explore programming, automation and foundations of intelligent systems.", image: roboticsImage, badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/programs/artificial-intelligence" },
  ],
};

export function HomepagePromotions({ published }: { published?: Record<string, unknown> }) {
  const ticker = (published?.["announcement_ticker"] as AnnouncementTicker | undefined) ?? defaultTicker;
  const courses = (published?.["it_courses"] as ItCourses | undefined) ?? defaultCourses;
  const [publishedAnnouncements, setPublishedAnnouncements] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    fetch("/api/cms/public/announcements", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : [])
      .then((value: Array<{ title?: string; body?: string }>) => {
        if (!active) return;
        setPublishedAnnouncements(value
          .map((item) => [item.title, item.body].filter((part): part is string => Boolean(part?.trim())).join(" — "))
          .filter(Boolean));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);
  const messages = ticker.enabled === false
    ? []
    : [...publishedAnnouncements, ...(ticker.announcements?.filter((message) => message.trim()) ?? defaultTicker.announcements ?? [])];
  const visibleCourses = courses.enabled === false
    ? []
    : (courses.courses?.filter((course) => course.enabled !== false) ?? defaultCourses.courses ?? []);

  return (
    <>
      {messages.length > 0 && (
        <section className="announcement-ticker" aria-label="Latest announcements">
          <div className="announcement-ticker-label">
            <span>{ticker.label || "ANNOUNCEMENTS"}</span>
          </div>
          <div className="announcement-ticker-window">
            <div
              className="announcement-ticker-track"
              style={{ "--ticker-duration": `${Math.max(12, Number(ticker.speed) || 36)}s` } as CSSProperties}
            >
              {[0, 1, 2, 3].map((copy) => (
                <div className="announcement-ticker-copy" key={copy} aria-hidden={copy === 1}>
                  {messages.map((message, index) => (
                    <span className="announcement-item" key={`${copy}-${index}`}>
                      <span>{message}</span>
                      <span className="announcement-separator" aria-hidden="true">◆</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {visibleCourses.length > 0 && (
        <ItCoursesOffers config={courses} />
      )}
    </>
  );
}

export function ItCoursesOffers({ config }: { config?: ItCourses | undefined }) {
  const courses = config ?? defaultCourses;
  const visibleCourses = courses.enabled === false
    ? []
    : (courses.courses?.filter((course) => course.enabled !== false) ?? defaultCourses.courses ?? []);

  if (!visibleCourses.length) return null;

  return (
    <section className="bg-brand-soft/45 py-20 md:py-24" aria-labelledby="it-courses-heading">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-3xl">
          <p className="eyebrow">Professional IT courses · Special offers</p>
          <h2 id="it-courses-heading" className="mt-4 text-3xl font-extrabold md:text-5xl">
            {courses.heading || defaultCourses.heading}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
            {courses.subtitle || defaultCourses.subtitle}
          </p>
        </div>
        <CourseCarousel
          courses={visibleCourses}
          autoplay={courses.autoplay !== false}
          interval={Number(courses.interval) > 0 ? Number(courses.interval) : 5000}
        />
      </div>
    </section>
  );
}

function CourseCarousel({ courses, autoplay, interval }: { courses: ItCourse[]; autoplay: boolean; interval: number }) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!api) return;
    const update = () => setSelected(api.selectedScrollSnap());
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !autoplay || hovered) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (api.canScrollNext()) api.scrollNext();
      else api.scrollTo(0);
    }, interval);
    return () => window.clearInterval(timer);
  }, [api, autoplay, hovered, interval]);

  return (
    <div
      className="relative mt-10"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Carousel
        setApi={setApi}
        opts={{ align: "start", loop: courses.length > 1, dragFree: false }}
        className="px-0"
        aria-label="IT course offers"
      >
        <CarouselContent className="ml-0">
          {courses.map((course, index) => (
            <CarouselItem
              key={`${course.title}-${index}`}
              className="basis-full pl-0"
            >
              <article className="mx-auto grid min-h-[440px] w-full max-w-5xl overflow-hidden rounded-3xl border border-border/70 bg-background shadow-[0_16px_48px_rgba(31,24,76,0.10)] md:min-h-[390px] md:grid-cols-[0.95fr_1.05fr]">
                <div className="group relative min-h-56 overflow-hidden bg-brand-soft md:min-h-full">
                  <ResponsiveImage
                    src={course.image || codingImage}
                    alt={course.title}
                    width={1024}
                    height={640}
                    sizes="(min-width:768px) 42vw, 100vw"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/35 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-primary/10" />
                  {course.badge && (
                    <span className="absolute left-5 top-5 rounded-full bg-brand-red px-4 py-2 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                      {course.badge}
                    </span>
                  )}
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8 md:p-10">
                  <p className="eyebrow">Explore your next opportunity</p>
                  <h3 className="mt-3 text-2xl font-extrabold leading-tight text-primary sm:text-3xl md:text-4xl">{course.title}</h3>
                  <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">{course.description}</p>
                  {(course.originalFee || course.discountedFee || course.discountLabel) && (
                    <div className="mt-5 flex flex-wrap items-end gap-2 border-t border-border pt-4">
                      {course.discountLabel && <span className="mr-auto text-xs font-bold text-brand-red">{course.discountLabel}</span>}
                      {course.originalFee && <span className="text-sm text-muted-foreground line-through">{course.originalFee}</span>}
                      {course.discountedFee && <span className="text-lg font-extrabold text-primary">{course.discountedFee}</span>}
                    </div>
                  )}
                  <Button asChild variant="premium" size="xl" className="mt-7 w-full sm:w-fit">
                    <AppLink href={course.ctaHref || "/contact"}>
                      {course.ctaText || "Get Your Offer Now"} <ArrowRight className="size-4" />
                    </AppLink>
                  </Button>
                  {course.detailsHref && (
                    <AppLink href={course.detailsHref} className="mt-4 w-fit text-sm font-bold text-primary hover:text-brand-red">
                      View course details
                    </AppLink>
                  )}
                </div>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className="mt-6 flex items-center justify-between">
        <div className="flex gap-2" aria-label="Choose course slide">
          {courses.map((course, index) => (
            <button
              key={`${course.title}-indicator-${index}`}
              type="button"
              aria-label={`Go to ${course.title}`}
              aria-current={selected === index}
              onClick={() => api?.scrollTo(index)}
              className={`h-2 rounded-full transition-all ${selected === index ? "w-7 bg-brand-red" : "w-2 bg-border hover:bg-muted-foreground"}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="premiumOutline" size="icon" aria-label="Previous course" onClick={() => api?.scrollPrev()}><ChevronLeft /></Button>
          <Button type="button" variant="premium" size="icon" aria-label="Next course" onClick={() => api?.scrollNext()}><ChevronRight /></Button>
        </div>
      </div>
    </div>
  );
}
