import { JSX, RefObject, useLayoutEffect, useState } from "react";

const IMAGE_PREVIEW_MAX_WIDTH = 220;
const IMAGE_PREVIEW_MAX_HEIGHT = 150;

interface ContentSizedImageProps {
  src: string;
  alt: string;
  className: string;
  contentRef: RefObject<HTMLDivElement | null>;
  maxWidth?: number;
  heightInset?: number;
  linkClassName?: string;
}

export function ContentSizedImage({
  src,
  alt,
  className,
  contentRef,
  maxWidth = IMAGE_PREVIEW_MAX_WIDTH,
  heightInset,
  linkClassName,
}: ContentSizedImageProps): JSX.Element {
  const [contentMetrics, setContentMetrics] = useState<{ height: number; inset: number } | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const maxImageHeight = contentMetrics === null
    ? IMAGE_PREVIEW_MAX_HEIGHT
    : Math.max(
      0,
      Math.min(IMAGE_PREVIEW_MAX_HEIGHT, contentMetrics.height - contentMetrics.inset),
    );
  let previewSize: { width: number; height: number } | null = null;

  if (imageSize) {
    const scale = Math.min(
      1,
      maxWidth / imageSize.width,
      maxImageHeight / imageSize.height,
    );
    previewSize = {
      width: imageSize.width * scale,
      height: imageSize.height * scale,
    };
  }
  const previewStyle = previewSize
    ? { ...previewSize, maxWidth, maxHeight: maxImageHeight }
    : { maxWidth, maxHeight: maxImageHeight };

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const updateContentHeight = () => {
      const height = content.getBoundingClientRect().height;
      if (height > 0) {
        const styleInset = Number.parseFloat(
          window.getComputedStyle(content).getPropertyValue("--content-image-height-inset"),
        );
        setContentMetrics({
          height,
          inset: heightInset ?? (Number.isFinite(styleInset) ? styleInset : 0),
        });
      }
    };

    updateContentHeight();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateContentHeight);
      return () => window.removeEventListener("resize", updateContentHeight);
    }

    const observer = new ResizeObserver(updateContentHeight);
    observer.observe(content);
    return () => observer.disconnect();
  }, [contentRef, heightInset]);

  return (
    <a className={linkClassName} href={src} target="_blank" rel="noopener noreferrer">
      <img
        className={className}
        src={src}
        alt={alt}
        loading="lazy"
        style={previewStyle}
        onLoad={(event) => {
          const { naturalWidth, naturalHeight } = event.currentTarget;
          if (naturalWidth > 0 && naturalHeight > 0) {
            setImageSize({ width: naturalWidth, height: naturalHeight });
          }
        }}
      />
    </a>
  );
}
