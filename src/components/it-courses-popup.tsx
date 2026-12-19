import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AppLink } from "@/components/app-link";
import artwork from "@/assets/Unlock Your Digital Future.webp";
import { useCmsSettings } from "@/lib/use-cms-settings";

export type PopupSlideItem = {
  id: string;
  image: string;
  alt?: string;
  href?: string;
  enabled?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  sortOrder?: number;
};

export function ItCoursesPopup() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const popup = (useCmsSettings().popup ?? {}) as {
    enabled?: boolean;
    frequency?: string;
    delayMilliseconds?: number;
    image?: string;
    alt?: string;
    href?: string;
    items?: PopupSlideItem[];
  };

  const slides = useMemo<PopupSlideItem[]>(() => {
    const now = Date.now();
    const rawItems = Array.isArray(popup.items) ? popup.items : [];
    const activeItems = rawItems
      .filter((item) => {
        if (!item?.image || item.enabled === false) return false;
        if (item.startsAt && new Date(item.startsAt).getTime() > now) return false;
        if (item.endsAt && new Date(item.endsAt).getTime() < now) return false;
        return true;
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    if (activeItems.length > 0) return activeItems;

    return [
      {
        id: "default-popup",
        image: popup.image || artwork,
        alt:
          popup.alt ||
          "Unique School System: Unlock Your Digital Future — view latest updates and announcements",
        href: popup.href || "/news",
        enabled: true,
      },
    ];
  }, [popup.items, popup.image, popup.alt, popup.href]);

  useEffect(() => {
    if (index >= slides.length) setIndex(0);
  }, [slides.length, index]);

  useEffect(() => {
    let timer = 0;
    const showPopup = () => setOpen(true);
    if (popup.enabled === false || slides.length === 0) return;
    const frequency = popup.frequency || "session";
    if (frequency === "once" && window.localStorage.getItem("unique-edtech-popup-seen") === "1") return;
    if (frequency === "session" && window.sessionStorage.getItem("unique-edtech-popup-seen") === "1") return;
    const show = () => {
      showPopup();
      if (frequency === "once") window.localStorage.setItem("unique-edtech-popup-seen", "1");
      if (frequency === "session") window.sessionStorage.setItem("unique-edtech-popup-seen", "1");
    };

    if (document.readyState === "complete") {
      timer = window.setTimeout(show, Math.max(0, Number(popup.delayMilliseconds) || 450));
    } else {
      window.addEventListener("load", show, { once: true });
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", show);
    };
  }, [popup.enabled, popup.delayMilliseconds, popup.frequency, slides.length]);

  const current = slides[index] ?? slides[0];
  const hasMultiple = slides.length > 1;

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  if (!current) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPortal>
        <DialogOverlay className="it-courses-popup-overlay" />
        <DialogPrimitive.Content className="it-courses-popup-content">
          <DialogTitle className="sr-only">Unique School System Announcements</DialogTitle>
          <DialogDescription className="sr-only">
            Promotional announcements and updates from Unique School System.
          </DialogDescription>

          <div className="relative overflow-hidden rounded-2xl">
            <AppLink
              href={current.href || "/news"}
              aria-label={current.alt || "View announcement details"}
              className="it-courses-popup-artwork-link block"
            >
              <img
                src={current.image}
                alt={current.alt || "School announcement"}
                width={1491}
                height={1055}
                fetchPriority="high"
                decoding="async"
                className="it-courses-popup-image transition-opacity duration-300"
              />
            </AppLink>

            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous announcement"
                  className="absolute left-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950/85"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next announcement"
                  className="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950/85"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-950/55 px-2.5 py-1.5 backdrop-blur">
                  {slides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === index ? "w-5 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <DialogClose asChild>
            <button type="button" className="it-courses-popup-close" aria-label="Close announcement popup">
              <X aria-hidden="true" />
            </button>
          </DialogClose>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
