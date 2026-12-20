import { memo } from "react";

export const AuroraBackground = memo(function AuroraBackground() {
  return (
    <div aria-hidden="true" className="ocean-aurora-stage">
      <div className="ocean-aurora-base" />
      <div className="ocean-aurora-ribbon ocean-aurora-ribbon-1" />
      <div className="ocean-aurora-ribbon ocean-aurora-ribbon-2" />
      <div className="ocean-aurora-ribbon ocean-aurora-ribbon-3" />
      <div className="ocean-aurora-ribbon ocean-aurora-ribbon-4" />
      <div className="ocean-aurora-ribbon ocean-aurora-ribbon-5" />
      <div className="ocean-aurora-ribbon ocean-aurora-ribbon-6" />
      <div className="ocean-aurora-veil" />
    </div>
  );
});
