import { useState } from 'react';

import { PicturePlaceholder } from '@components/PicturePlaceholder';

import { ResponsiveImageProps } from './types';

/**
 * A simple wrapper over the `<img />` tag.
 *
 * When the image fails to load, a grey picture placeholder takes its place.
 * It gets the same `className` (so the same size and spacing) and keeps
 * `alt` as its accessible name.
 *
 * Don't forget to adjust Device Pixel Ratio in DevTools
 * when testing srcSet, and use Hard Reload to force the
 * browser to load an image of another resolution.
 * */
const ResponsiveImage = ({
  src,
  alt,
  className,
  ...props
}: ResponsiveImageProps) => {
  // Keyed by URL so a new src gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string>();

  if (failedSrc === src) {
    return (
      <PicturePlaceholder
        className={className}
        aria-label={alt || undefined}
        data-testid="responsive-image-placeholder"
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(src)}
      {...props}
    />
  );
};

export default ResponsiveImage;
