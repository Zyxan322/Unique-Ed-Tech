import { memo } from "react";

/**
 * Opera-Inspired Premium Aurora — Soft Red & Blue Flowing Light Ribbons
 *
 * SVG-based flowing curved ribbon formations with Gaussian blur,
 * creating a continuous atmospheric light effect similar to Opera Browser's
 * live Aurora theme — adapted for a WHITE background website.
 *
 * Uses a 720x450 internal viewBox (4x fewer blur pixels than 1440x900)
 * scaled smoothly across the viewport for maximum Chrome GPU efficiency.
 */
export const AuroraBackground = memo(function AuroraBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-50 overflow-hidden select-none"
      style={{ contain: "strict" }}
    >
      {/* Pure white canvas */}
      <div className="absolute inset-0 bg-white" />

      {/* ── SVG Aurora Ribbon System (720x450 viewBox for 4x faster GPU blur) ── */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 720 450"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="optimizeSpeed"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="af-b40" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="af-b55" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation="21" />
          </filter>
          <filter id="af-b70" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="29" />
          </filter>

          <linearGradient id="lg-r1" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#F1C2CC" stopOpacity="0" />
            <stop offset="18%" stopColor="#E8A0AC" stopOpacity="0.9" />
            <stop offset="52%" stopColor="#D98698" stopOpacity="1" />
            <stop offset="82%" stopColor="#E8A0AC" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F1C2CC" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="lg-r2" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#E8A0AC" stopOpacity="0" />
            <stop offset="28%" stopColor="#D98698" stopOpacity="0.95" />
            <stop offset="62%" stopColor="#E8A0AC" stopOpacity="0.80" />
            <stop offset="100%" stopColor="#F1C2CC" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="lg-b1" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#C0D9F5" stopOpacity="0" />
            <stop offset="22%" stopColor="#94BCEB" stopOpacity="0.9" />
            <stop offset="58%" stopColor="#789FD0" stopOpacity="1" />
            <stop offset="84%" stopColor="#94BCEB" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#C0D9F5" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="lg-b2" x1="100%" y1="30%" x2="0%" y2="70%">
            <stop offset="0%" stopColor="#C0D9F5" stopOpacity="0" />
            <stop offset="30%" stopColor="#94BCEB" stopOpacity="0.95" />
            <stop offset="68%" stopColor="#789FD0" stopOpacity="0.80" />
            <stop offset="100%" stopColor="#C0D9F5" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="lg-blend" x1="0%" y1="30%" x2="100%" y2="70%">
            <stop offset="0%" stopColor="#E8A0AC" stopOpacity="0" />
            <stop offset="32%" stopColor="#C4A8C8" stopOpacity="0.9" />
            <stop offset="62%" stopColor="#94BCEB" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#C0D9F5" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g className="ar-r1" filter="url(#af-b40)" opacity="0.32">
          <path d="M -150 115 C 90 55 280 160 450 107.5 C 540 82.5 635 142.5 870 97.5 L 870 195 C 635 230 540 167.5 450 195 C 280 245 90 132.5 -150 202.5 Z" fill="url(#lg-r1)" />
        </g>

        <g className="ar-b1" filter="url(#af-b55)" opacity="0.34">
          <path d="M 290 -45 C 395 20 500 92.5 600 157.5 C 660 197.5 740 212.5 870 202.5 L 870 287.5 C 740 295 660 275 600 230 C 500 160 395 82.5 290 37.5 Z" fill="url(#lg-b1)" />
        </g>

        <g className="ar-r2" filter="url(#af-b55)" opacity="0.26">
          <path d="M -150 265 C 70 217.5 255 292.5 430 252.5 C 527.5 231 642.5 272.5 870 245 L 870 334 C 642.5 356 527.5 312.5 430 336 C 255 370 70 291 -150 343 Z" fill="url(#lg-r2)" />
        </g>

        <g className="ar-b2" filter="url(#af-b40)" opacity="0.28">
          <path d="M 380 -77.5 C 457.5 -27.5 542.5 32.5 632.5 67.5 C 692.5 87.5 762.5 77.5 870 45 L 870 136 C 762.5 164 692.5 169 632.5 147 C 542.5 108 457.5 42.5 380 5 Z" fill="url(#lg-b2)" />
        </g>

        <g className="ar-blend" filter="url(#af-b70)" opacity="0.22">
          <path d="M 70 137.5 C 220 87.5 372.5 192.5 527.5 146 C 592.5 125 672.5 163 780 129 L 780 247.5 C 672.5 274 592.5 230 527.5 252.5 C 372.5 294 220 181 70 241 Z" fill="url(#lg-blend)" />
        </g>

        <g className="ar-atm" filter="url(#af-b70)" opacity="0.16">
          <path d="M -210 50 C 122.5 142.5 330 40 555 142.5 C 674 179 779 131 950 162.5 L 950 282.5 C 779 247.5 674 295 555 250 C 330 150 122.5 247.5 -210 162.5 Z" fill="url(#lg-r1)" />
        </g>
      </svg>

      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 130% 110% at 50% 50%, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.10) 55%, rgba(255,255,255,0.22) 100%)",
        }}
      />
    </div>
  );
});
