import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealDirection = "up" | "down" | "left" | "right" | "scale" | "clip";

export function SectionReveal({
  children,
  className,
  delay = 0,
  direction = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: RevealDirection;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "48px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hidden = {
    up: "translate-y-7 opacity-0",
    down: "-translate-y-7 opacity-0",
    left: "translate-x-8 opacity-0",
    right: "-translate-x-8 opacity-0",
    scale: "scale-[.96] opacity-0",
    clip: "scale-[1.03] opacity-0 [clip-path:inset(10%_0%_0%_0%_round_1rem)]",
  }[direction];

  const shown =
    direction === "clip"
      ? "scale-100 opacity-100 [clip-path:inset(0%_0%_0%_0%_round_1rem)]"
      : "translate-x-0 translate-y-0 scale-100 opacity-100";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
      className={cn(
        "transition-[transform,opacity,clip-path] duration-700 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transform-none motion-reduce:transition-none",
        visible ? shown : hidden,
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Lightweight word-by-word staggered reveal for editorial headings.
 * Runs once via IntersectionObserver — zero scroll-event overhead.
 */
export function StaggerHeading({
  text,
  className,
  as: Tag = "h2",
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "40px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const words = text.split(" ");

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
          <span
            aria-hidden="true"
            style={{ transitionDelay: visible ? `${Math.min(index * 45, 360)}ms` : "0ms" }}
            className={cn(
              "inline-block transition-[transform,opacity] duration-600 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transform-none motion-reduce:opacity-100",
              visible ? "translate-y-0 opacity-100" : "translate-y-[110%] opacity-0",
            )}
          >
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}
