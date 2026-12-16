import { JSX, RefObject, useLayoutEffect, useState } from "react";

const IMAGE_PREVIEW_MAX_WIDTH = 220;
const IMAGE_PREVIEW_MAX_HEIGHT = 150;

interface ContentSizedImageProps {
  src: string;
  alt: string;
  className: string;
  contentRef: RefObject<HTMLDivElement | null>;
  maxWidth?: number;
}

export function ContentSizedImage({
  src,
  alt,
  className,
  contentRef,
  maxWidth = IMAGE_PREVIEW_MAX_WIDTH,
}: ContentSizedImageProps): JSX.Element {
  const [contentHeight, setContentHeight] = useState<number | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const maxImageHeight = contentHeight === null
    ? IMAGE_PREVIEW_MAX_HEIGHT
    : Math.min(IMAGE_PREVIEW_MAX_HEIGHT, contentHeight);
  let previewWidth: number | undefined;

  if (imageSize) {
    const scale = Math.min(
      1,
      maxWidth / imageSize.width,
      maxImageHeight / imageSize.height,
    );
    previewWidth = imageSize.width * scale;
  }
  const previewStyle = {
    width: previewWidth,
    height: "auto",
    maxWidth: `min(100%, ${maxWidth}px)`,
    maxHeight: maxImageHeight,
  };

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const updateContentHeight = () => {
      const height = content.getBoundingClientRect().height;
      if (height > 0) {
        setContentHeight(height);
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
  }, [contentRef]);

  return (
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
  );
}
