import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealDirection = "up" | "down" | "left" | "right" | "scale";

export function SectionReveal({ children, className, delay = 0, direction = "up" }: { children: ReactNode; className?: string; delay?: number; direction?: RevealDirection }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.08, rootMargin: "40px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const hidden = {
    up: "translate-y-7 opacity-0",
    down: "-translate-y-7 opacity-0",
    left: "translate-x-8 opacity-0",
    right: "-translate-x-8 opacity-0",
    scale: "scale-[.97] opacity-0",
  }[direction];
  return <div ref={ref} style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }} className={cn("transition-[transform,opacity] duration-600 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transform-none", visible ? "translate-x-0 translate-y-0 scale-100 opacity-100" : hidden, className)}>{children}</div>;
}
