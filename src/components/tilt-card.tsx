import { useEffect, useRef, type HTMLAttributes, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export function TiltCard({ className, children, ...props }: HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  const rafRef = useRef(0);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const move = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      node.style.setProperty("--tilt-x", `${((0.5 - y) * 8).toFixed(2)}deg`);
      node.style.setProperty("--tilt-y", `${((x - 0.5) * 8).toFixed(2)}deg`);
      node.style.setProperty("--shine-x", `${(x * 100).toFixed(1)}%`);
      node.style.setProperty("--shine-y", `${(y * 100).toFixed(1)}%`);
      node.style.setProperty("--media-x", `${((0.5 - x) * 10).toFixed(1)}px`);
      node.style.setProperty("--media-y", `${((0.5 - y) * 8).toFixed(1)}px`);
    });
  };

  const reset = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const node = ref.current;
    if (!node) return;
    node.style.removeProperty("--tilt-x");
    node.style.removeProperty("--tilt-y");
    node.style.removeProperty("--media-x");
    node.style.removeProperty("--media-y");
  };

  return <article ref={ref} onPointerMove={move} onPointerLeave={reset} className={cn("premium-card group", className)} {...props}>{children}<span aria-hidden className="card-shine" /></article>;
}
