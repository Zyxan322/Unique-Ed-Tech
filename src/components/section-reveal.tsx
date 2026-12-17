import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealDirection = "up" | "down" | "left" | "right" | "scale" | "clip" | "curtain";

const nearViewportCallbacks = new Map<Element, () => void>();
let nearViewportObserver: IntersectionObserver | undefined;

function runWhenNearViewport(node: Element, callback: () => void) {
  if (typeof IntersectionObserver === "undefined") {
    callback();
    return () => {};
  }

  nearViewportCallbacks.set(node, callback);
  if (!nearViewportObserver) {
    nearViewportObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        nearViewportObserver?.unobserve(entry.target);
        const onVisible = nearViewportCallbacks.get(entry.target);
        nearViewportCallbacks.delete(entry.target);
        onVisible?.();
      }
    }, { rootMargin: "200px 0px" });
  }
  nearViewportObserver.observe(node);

  return () => {
    nearViewportCallbacks.delete(node);
    nearViewportObserver?.unobserve(node);
  };
}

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

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let cancelled = false;
    let revertContext: (() => void) | undefined;
    const fromVars = {
      up: { y: 36, opacity: 0 },
      down: { y: -36, opacity: 0 },
      left: { x: 40, opacity: 0 },
      right: { x: -40, opacity: 0 },
      scale: { scale: 0.94, opacity: 0 },
      clip: { scale: 1.12, opacity: 0, clipPath: "inset(12% 0% 0% 0% round 1rem)" },
      curtain: { scale: 1.12, opacity: 0, clipPath: "inset(0% 16% 0% 0% round 1rem)" },
    }[direction];

    const isMask = direction === "clip" || direction === "curtain";

    const stopObserving = runWhenNearViewport(node, () => {
      import("@/lib/gsap").then(({ gsap }) => {
        if (cancelled || !node.isConnected) return;
        const ctx = gsap.context(() => {
          gsap.fromTo(node, fromVars, {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            ...(isMask ? { clipPath: "inset(0% 0% 0% 0% round 1rem)" } : {}),
            duration: isMask ? 1.15 : 0.9,
            delay: delay / 1000,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: node,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          });
        });
        revertContext = () => ctx.revert();
      });
    });
    return () => {
      cancelled = true;
      stopObserving();
      revertContext?.();
    };
  }, [delay, direction]);

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}

/**
 * Word-by-word staggered reveal powered by GSAP ScrollTrigger.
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

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const wordSpans = node.querySelectorAll<HTMLElement>("[data-word]");
    if (!wordSpans.length) return;

    let cancelled = false;
    let revertContext: (() => void) | undefined;
    const stopObserving = runWhenNearViewport(node, () => {
      import("@/lib/gsap").then(({ gsap }) => {
        if (cancelled || !node.isConnected) return;
        const ctx = gsap.context(() => {
          gsap.fromTo(
            wordSpans,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.055,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: node,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }, ref);
        revertContext = () => ctx.revert();
      });
    });

    return () => {
      cancelled = true;
      stopObserving();
      revertContext?.();
    };
  }, [text]);

  const words = text.split(" ");

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
          <span aria-hidden="true" data-word="" className="inline-block">
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Character-by-character CSS-driven masked reveal for the Hero headline.
 * Animates immediately on mount via pure CSS keyframes (instant LCP).
 */
export function SplitCharHeading({
  text,
  className,
  baseDelay = 120,
}: {
  text: string;
  className?: string;
  baseDelay?: number;
}) {
  const words = text.split(" ");
  let charCursor = 0;

  return (
    <h1 className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
          {Array.from(word).map((char, cIdx) => {
            const delay = baseDelay + charCursor * 22;
            charCursor += 1;
            return (
              <span key={`${char}-${cIdx}`} className="inline-block overflow-hidden align-bottom">
                <span
                  aria-hidden="true"
                  className="char-rise inline-block"
                  style={{ animationDelay: `${delay}ms` }}
                >
                  {char}
                </span>
              </span>
            );
          })}
          {wIdx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </h1>
  );
}

/**
 * Smooth GSAP ScrollTrigger count-up for verified school figures.
 */
export function AnimatedCounter({
  value,
  suffix = "",
  duration = 1.1,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const counter = { val: 0 };
    let cancelled = false;
    let revertContext: (() => void) | undefined;
    const stopObserving = runWhenNearViewport(node, () => {
      import("@/lib/gsap").then(({ gsap }) => {
        if (cancelled || !node.isConnected) return;
        const ctx = gsap.context(() => {
          gsap.to(counter, {
            val: value,
            duration,
            ease: "power2.out",
            onUpdate: () => setDisplay(Math.round(counter.val)),
            scrollTrigger: {
              trigger: node,
              start: "top 90%",
              once: true,
            },
          });
        });
        revertContext = () => ctx.revert();
      });
    });

    return () => {
      cancelled = true;
      stopObserving();
      revertContext?.();
    };
  }, [value, duration]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}
