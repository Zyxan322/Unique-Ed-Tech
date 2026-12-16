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

const DISMISSAL_KEY = "unique-edtech-it-courses-popup";

export function ItCoursesPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem(DISMISSAL_KEY)) return;

    let timer = 0;
    const showPopup = () => {
      if (window.sessionStorage.getItem(DISMISSAL_KEY)) return;
      window.sessionStorage.setItem(DISMISSAL_KEY, "shown");
      setOpen(true);
    };

    if (document.readyState === "complete") {
      timer = window.setTimeout(showPopup, 450);
    } else {
      window.addEventListener("load", showPopup, { once: true });
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", showPopup);
    };
  }, []);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) window.sessionStorage.setItem(DISMISSAL_KEY, "dismissed");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogPortal>
        <DialogOverlay className="it-courses-popup-overlay" />
        <DialogPrimitive.Content className="it-courses-popup-content">
          <DialogTitle className="sr-only">Unique School System IT courses</DialogTitle>
          <DialogDescription className="sr-only">
            Promotional information about IT courses at Unique School System.
          </DialogDescription>
          <AppLink
            href="/programs"
            aria-label="View IT courses and special offers"
            className="it-courses-popup-artwork-link"
          >
            <img
              src={artwork}
              alt="Unique School System: Unlock Your Digital Future — view IT courses and special offers"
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
