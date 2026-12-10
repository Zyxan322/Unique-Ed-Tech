import { forwardRef, type ImgHTMLAttributes } from "react";
import { imageSrcSets } from "@/lib/image-sources";

type ResponsiveImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
};

export const ResponsiveImage = forwardRef<HTMLImageElement, ResponsiveImageProps>(
  function ResponsiveImage({ src, decoding, ...props }, ref) {
    return (
      <img
        {...props}
        ref={ref}
        src={src}
        srcSet={imageSrcSets[src] ?? props.srcSet}
        decoding={decoding ?? "async"}
      />
    );
  },
);
