import { useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Globe,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Facebook,
  Instagram,
  Youtube,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { AppLink } from "@/components/app-link";
import { AuroraBackground } from "@/components/aurora-background";
import { SectionReveal } from "@/components/section-reveal";
import { Button } from "@/components/ui/button";
import logo from "@/assets/UIES-Logo.png.webp";
import { useCmsSettings } from "@/lib/use-cms-settings";

type SubLink = { label: string; href: string };
type NavItem = { label: string; href: string; children?: readonly SubLink[] };

const nav: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Academics",
    href: "/academics",
    children: [
      { label: "Play Group", href: "/academics/play-group" },
      { label: "Nursery", href: "/academics/nursery" },
      { label: "Prep", href: "/academics/prep" },
      ...Array.from({ length: 9 }, (_, index) => ({
        label: `Grade ${index + 1}`,
        href: `/academics/grade-${index + 1}`,
      })),
    ],
  },
  {
    label: "News",
    href: "/news",
    children: [
      { label: "All School News", href: "/news" },
      { label: "School Events", href: "/news?category=School+Events" },
      { label: "Student Achievements", href: "/news?category=Student+Achievements" },
      { label: "Academic Competitions", href: "/news?category=Academic+Competitions" },
      { label: "Sports Activities", href: "/news?category=Sports+Activities" },
      { label: "Important Notices", href: "/news?category=Important+Notices" },
    ],
  },
  { label: "Campus", href: "/campus-life" },
  {
    label: "Admissions",
    href: "/admissions",
    children: [
      { label: "Admissions Process", href: "/admissions/process" },
      { label: "Apply Now", href: "/admissions/apply" },
      { label: "Book a Visit", href: "/admissions/book-visit" },
      { label: "FAQs", href: "/admissions/faq" },
    ],
  },
  { label: "Activities", href: "/activities" },
  { label: "Faculty", href: "/faculty" },
  { label: "Gallery", href: "/gallery" },
  { label: "Resources", href: "/resources" },
  { label: "Contact", href: "/contact" },
];

const socialIcons = new Map([
  ["YouTube", Youtube],
  ["WhatsApp", MessageCircle],
  ["Facebook", Facebook],
  ["Instagram", Instagram],
]);

function LogoImage({
  src,
  alt,
  width,
  height,
  className,
  fetchPriority,
}: {
  src?: string;
  alt: string;
  width: number;
  height: number;
  className: string;
  fetchPriority?: "high" | "low" | "auto";
}) {
  const [resolvedSrc, setResolvedSrc] = useState(src || logo);

  useEffect(() => {
    setResolvedSrc(src || logo);
  }, [src]);

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      decoding="async"
      fetchPriority={fetchPriority}
      className={className}
      onError={(event) => {
        if (resolvedSrc !== logo) {
          setResolvedSrc(logo);
          event.currentTarget.onerror = null;
        }
      }}
    />
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const siteSettings = useCmsSettings();
  const header = siteSettings.header ?? {};
  const footer = siteSettings.footer ?? {};
  const newsNavItem = nav.find((item) => item.label === "News")!;
  const navigation = (header.navigation ?? nav).map((item) =>
    item.label === "Programs" || item.href === "/programs" ? newsNavItem : item,
  );
  const logoUrl = header.logo || logo;
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);
  const mobileDialogRef = useRef<HTMLDivElement>(null);
  const desktopTriggerRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const nextScrolled = y > 36;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }
      if (progressBarRef.current) {
        const available = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = available > 0 ? Math.min(1, Math.max(0, y / available)) : 0;
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      desktopTriggerRefs.current.get(openMenu)?.focus();
      setOpenMenu(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openMenu]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    mobileCloseButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        mobileMenuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !mobileDialogRef.current) return;
      const focusable = mobileDialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      const first = focusable.item(0);
      const last = focusable.item(focusable.length - 1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>, label: string) => {
    if (event.pointerType === "mouse") setOpenMenu(label);
  };

  return (
    <div className="relative min-h-dvh bg-transparent text-foreground">
      <AuroraBackground />
      <header className={`site-header fixed inset-x-0 top-0 z-50 ${scrolled ? "is-scrolled" : ""}`}>
        <div
          ref={progressBarRef}
          className="scroll-progress"
          style={{ transform: "scaleX(0)" }}
        />
        <div
          className={`mx-auto grid max-w-[1440px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 transition-[height] duration-300 md:px-6 ${
            scrolled ? "h-[70px]" : "h-[82px]"
          }`}
        >
          <AppLink
            href="/"
            aria-label="Unique EdTech home"
            className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/15 bg-white p-1 shadow-sm transition-transform hover:scale-[1.03] focus-visible:outline-offset-4"
          >
            <LogoImage
              src={logoUrl}
              alt="Unique EdTech School System crest"
              width={58}
              height={58}
              fetchPriority="high"
              className="h-full w-full object-contain"
            />
          </AppLink>

          <nav aria-label="Primary navigation" className="site-nav hidden min-w-0 items-center justify-center gap-2 xl:flex 2xl:gap-3">
            {navigation.map((item) => {
              const menuId = `nav-menu-${item.label.toLowerCase()}`;
              if (!item.children) {
                return (
                  <AppLink
                    key={item.href}
                    href={item.href}
                    activeOptions={{ exact: item.href === "/" }}
                    className="nav-link whitespace-nowrap text-[11px] font-semibold text-white/75 transition-colors hover:text-brand-gold data-[status=active]:text-brand-gold 2xl:text-xs"
                  >
                    {item.label}
                  </AppLink>
                );
              }
              const isOpen = openMenu === item.label;
              return (
                <div
                  key={item.href}
                  className="nav-group relative"
                  onPointerEnter={(event) => handlePointerEnter(event, item.label)}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "mouse") setOpenMenu(null);
                  }}
                  onFocus={() => setOpenMenu(item.label)}
                >
                  <div className="flex items-center">
                    <AppLink
                      href={item.href}
                      className={
                        item.label === "News"
                          ? "nav-link whitespace-nowrap rounded-full bg-brand-gold/15 px-3 py-1 text-[11px] font-bold text-brand-gold ring-1 ring-brand-gold/45 transition-all hover:bg-brand-gold/25 hover:text-white data-[status=active]:bg-brand-gold data-[status=active]:text-[#17105F] 2xl:text-xs"
                          : "nav-link whitespace-nowrap text-[11px] font-semibold text-white/75 transition-colors hover:text-brand-gold data-[status=active]:text-brand-gold 2xl:text-xs"
                      }
                    >
                      {item.label}
                    </AppLink>
                    <button
                      ref={(node) => {
                        if (node) desktopTriggerRefs.current.set(item.label, node);
                        else desktopTriggerRefs.current.delete(item.label);
                      }}
                      type="button"
                      className="nav-menu-trigger ml-0.5 grid size-7 place-items-center rounded-md text-white/70 transition-colors hover:text-brand-gold focus-visible:text-brand-gold"
                      aria-label={`${isOpen ? "Close" : "Open"} ${item.label} submenu`}
                      aria-expanded={isOpen}
                      aria-controls={menuId}
                      onClick={() => setOpenMenu(isOpen ? null : item.label)}
                    >
                      <ChevronDown className={`size-3.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                  {isOpen && (
                    <div id={menuId} className="nav-dropdown" aria-label={`${item.label} pages`}>
                      <AppLink href={item.href} className="nav-dropdown-root">
                        Explore {item.label}
                        <ArrowRight className="size-3.5" />
                      </AppLink>
                      <ul className={item.label === "Academics" || item.label === "News" ? "nav-dropdown-grid" : ""}>
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <AppLink href={child.href} className="nav-dropdown-link">
                              {child.label}
                              <ArrowRight className="size-3.5" />
                            </AppLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-2">
            <Button asChild variant="premium" className="h-10">
              <AppLink href={header.applyHref || "/admissions/apply"}>
                {header.applyLabel || "Apply"} <ArrowRight />
              </AppLink>
            </Button>
            <Button
              ref={mobileMenuButtonRef}
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen(true)}
              className="min-h-11 min-w-11 text-white hover:bg-white/10 hover:text-brand-gold xl:hidden"
            >
              <Menu />
            </Button>
          </div>
        </div>
      </header>

      {open && (
        <div
          ref={mobileDialogRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="mobile-nav fixed inset-0 z-[60] overflow-y-auto p-6 text-white xl:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="flex items-center justify-between">
            <LogoImage
              src={logoUrl}
              alt="Unique EdTech School System crest"
              width={64}
              height={64}
              className="h-16 w-16 rounded-2xl bg-white object-contain p-1"
            />
            <Button
              ref={mobileCloseButtonRef}
              variant="ghost"
              size="icon"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
              className="min-h-11 min-w-11 text-white hover:bg-white/10 hover:text-brand-gold"
            >
              <X />
            </Button>
          </div>
          <nav aria-label="Mobile navigation" className="mx-auto mt-8 max-w-xl">
            <ul className="divide-y divide-white/10">
              {navigation.map((item) => {
                const isOpen = openMenu === item.label;
                const menuId = `mobile-nav-menu-${item.label.toLowerCase()}`;
                return (
                  <li key={item.href} className="py-2">
                    <div className="flex items-center justify-between gap-4">
                      <AppLink
                        href={item.href}
                        onClick={() => setOpen(false)}
                        activeOptions={{ exact: item.href === "/" }}
                        className="mobile-nav-link py-2 font-display text-xl font-bold text-white/90 transition-colors hover:text-brand-gold data-[status=active]:text-brand-gold"
                      >
                        {item.label}
                      </AppLink>
                      {item.children && (
                        <button
                          type="button"
                          className="grid size-11 shrink-0 place-items-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-brand-gold"
                          aria-label={`${isOpen ? "Close" : "Open"} ${item.label} submenu`}
                          aria-expanded={isOpen}
                          aria-controls={menuId}
                          onClick={() => setOpenMenu(isOpen ? null : item.label)}
                        >
                          <ChevronDown className={`size-5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                      )}
                    </div>
                    {item.children && isOpen && (
                      <ul id={menuId} className="mobile-subnav grid gap-1 pb-3 pl-4 sm:grid-cols-2">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <AppLink
                              href={child.href}
                              onClick={() => setOpen(false)}
                              className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-brand-gold"
                            >
                              {child.label}
                              <ArrowRight className="size-3.5 shrink-0" />
                            </AppLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mx-auto mt-6 flex max-w-xl flex-wrap gap-3">
            <Button asChild variant="hero" size="xl">
              <AppLink href={header.applyHref || "/admissions/apply"} onClick={() => setOpen(false)}>
                {footer.applyLabel || "Apply now"}
              </AppLink>
            </Button>
          </div>
        </div>
      )}

      <main className="overflow-x-clip">{children}</main>
      <footer className="premium-footer">
        <div className="footer-cloud" aria-hidden />
        <div className="footer-glass relative mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-14">
          <SectionReveal>
            <div className="footer-cta grid gap-8 px-7 py-10 md:grid-cols-[1fr_auto] md:items-end md:px-10">
              <div>
                <p className="footer-eyebrow mb-3 text-xs font-bold uppercase tracking-[.2em]">{footer.eyebrow || "Admissions · 2026"}</p>
                <h2 className="max-w-3xl text-4xl font-extrabold md:text-6xl">{footer.heading || "Let's build a brighter future together."}</h2>
                <p className="footer-description mt-5 max-w-2xl text-sm leading-6">{footer.description || "Begin a learning journey shaped by academic purpose, technology, creativity and confidence."}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="hero" size="xl"><AppLink href={footer.applyHref || "/admissions/apply"}>{footer.applyLabel || "Apply now"} <ArrowRight /></AppLink></Button>
                <Button asChild variant="premiumOutline" size="xl"><AppLink href={footer.contactHref || "/contact"}>{footer.contactLabel || "Contact us"} <ArrowRight /></AppLink></Button>
              </div>
            </div>
          </SectionReveal>
          <div className="footer-columns grid gap-x-10 gap-y-12 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_repeat(3,1fr)]">
            <SectionReveal direction="scale">
              <div>
                <div className="footer-logo-shell"><LogoImage src={logoUrl} alt="Unique EdTech crest" width={82} height={82} className="h-20 w-20 object-contain" /></div>
                <h3 className="mt-6 font-display text-xl font-bold">{footer.schoolName || "Unique EdTech"}</h3>
                <p className="footer-muted mt-2 max-w-xs whitespace-pre-line text-sm leading-6">{footer.schoolDescription || "School System · DM Chapter G, Magnolia\nLearning with purpose. Creating with confidence."}</p>
                {footer.socialLinks && footer.socialLinks.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-3" aria-label="Social media">
                    {footer.socialLinks.map((item) => {
                      const Icon = socialIcons.get(item.label) ?? Globe;
                      return (
                        <a key={`${item.label}-${item.href}`} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label} className="footer-social">
                          <Icon aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </SectionReveal>
            {(footer.linkGroups ?? []).map((group, index) => (
              <SectionReveal key={group.heading} delay={(index + 1) * 90}>
                <div>
                  <h3 className="footer-group-heading mb-6 text-xs font-bold uppercase tracking-[.18em]">{group.heading}</h3>
                  <ul className="footer-muted space-y-3 text-sm">
                    {group.links.map((item) => <li key={`${item.label}-${item.href}`}><AppLink href={item.href} className="footer-link">{item.label}<ArrowRight className="size-3" /></AppLink></li>)}
                  </ul>
                </div>
              </SectionReveal>
            ))}
          </div>
          <SectionReveal>
            <div className="footer-contact-grid">
              <div><span className="footer-contact-icon"><MapPin /></span><div><p className="footer-contact-label">Visit</p><p>{footer.address || "DM Chapter G, Magnolia"}</p></div></div>
              <a href={`tel:${footer.phoneHref || "+923004140855"}`}><span className="footer-contact-icon"><Phone /></span><div><p className="footer-contact-label">Call</p><p>{footer.phone || "0300 4140855"}</p></div></a>
              <a href={`mailto:${footer.email || "uniquedmchapter@gmail.com"}`}><span className="footer-contact-icon"><Mail /></span><div><p className="footer-contact-label">Email</p><p className="break-all">{footer.email || "uniquedmchapter@gmail.com"}</p></div></a>
            </div>
          </SectionReveal>
          <div className="footer-bottom flex flex-col justify-between gap-4 pt-6 text-xs md:flex-row md:items-center">
            <p>{footer.copyright || "© 2026 Unique EdTech — DM Chapter G, Magnolia"}</p>
            <a href={footer.headOfficeHref || "https://www.uniqueschool.edu.pk"} target="_blank" rel="noopener noreferrer" className="footer-office-link inline-flex items-center gap-2 transition-colors">
              <Globe className="size-3.5" />
              <span>{footer.headOfficeLabel || "Head Office: www.uniqueschool.edu.pk"}</span>
            </a>
          </div>
        </div>
      </footer>
      <a href={`https://wa.me/${footer.whatsappNumber || "923004140855"}`} target="_blank" rel="noreferrer" aria-label="Chat with Unique EdTech on WhatsApp" className="group fixed bottom-5 right-5 z-40 flex min-h-12 items-center gap-2 rounded-full bg-primary px-4 text-primary-foreground shadow-xl transition-transform hover:-translate-y-1">
        <MessageCircle className="size-5" /><span className="hidden text-sm font-semibold sm:inline">{footer.whatsappLabel || "Chat with us"}</span>
      </a>
      {scrolled && (
        <Button size="icon" variant="premiumOutline" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="fixed bottom-20 right-5 z-40 min-h-11 min-w-11 rounded-full">
          <ChevronUp />
        </Button>
      )}
    </div>
  );
}
