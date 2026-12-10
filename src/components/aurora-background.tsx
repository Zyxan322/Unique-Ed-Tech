import { memo } from "react";

export const AuroraBackground = memo(function AuroraBackground() {
  return (
    <div aria-hidden="true" className="ambient-backdrop">
      <div className="ambient-glow ambient-glow-one" />
      <div className="ambient-glow ambient-glow-two" />
    </div>
  );
});
