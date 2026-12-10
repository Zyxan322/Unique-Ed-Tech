import { useEffect, useRef } from "react";
import { ResponsiveImage } from "@/components/responsive-image";
import { cn } from "@/lib/utils";

export function ParallaxImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const image = ref.current;
    if (
      !image ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(max-width: 767px)").matches
    ) {
      return;
    }
    let frame = 0;
    let active = false;
    const update = () => {
      frame = 0;
      const rect = image.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      image.style.setProperty("--parallax-y", `${Math.max(-32, Math.min(32, progress * -40)).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (active && !frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        active = Boolean(entry?.isIntersecting);
        if (active && !frame) frame = requestAnimationFrame(update);
      },
      { rootMargin: "150px 0px" },
    );
    observer.observe(image);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return <ResponsiveImage ref={ref} src={src} alt={alt} width={1024} height={683} sizes="100vw" loading="lazy" className={cn("parallax-media", className)} />;
}
