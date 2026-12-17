import { useEffect, useState } from "react";
import { X } from "lucide-react";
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

export function ItCoursesPopup() {
  const [open, setOpen] = useState(false);
  const popup = useCmsSettings().popup ?? {};

  useEffect(() => {
    let timer = 0;
    const showPopup = () => setOpen(true);
    if (popup.enabled === false) return;
    const frequency = popup.frequency || "every-visit";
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
  }, [popup.enabled, popup.delayMilliseconds, popup.frequency]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPortal>
        <DialogOverlay className="it-courses-popup-overlay" />
        <DialogPrimitive.Content className="it-courses-popup-content">
          <DialogTitle className="sr-only">Unique School System IT courses</DialogTitle>
          <DialogDescription className="sr-only">
            Promotional information about IT courses at Unique School System.
          </DialogDescription>
          <AppLink
            href={popup.href || "/programs"}
            aria-label="View IT courses and special offers"
            className="it-courses-popup-artwork-link"
          >
            <img
              src={popup.image || artwork}
              alt={popup.alt || "Unique School System: Unlock Your Digital Future — view IT courses and special offers"}
              width={1491}
              height={1055}
              fetchPriority="high"
              decoding="async"
              className="it-courses-popup-image"
            />
          </AppLink>
          <DialogClose asChild>
            <button type="button" className="it-courses-popup-close" aria-label="Close IT courses promotion">
              <X aria-hidden="true" />
            </button>
          </DialogClose>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
