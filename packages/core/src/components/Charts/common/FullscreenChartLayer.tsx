import type { ReactNode } from 'react';
import { useTheme } from '@emotion/react';
import { useFeatureFlag } from '@contexts/FeatureFlags';
import { getZIndex } from '@styles/zIndex';
import { ChartBackground } from './ChartBackground';

/**
 * Lifts a fullscreen chart (and its backdrop) onto the modal tier. The chart
 * and backdrop keep their own small z-indexes relative to each other; this
 * wrapper is the stacking context that puts the pair above the page. It has
 * no box of its own, since everything inside is `position: fixed`.
 *
 * Without `zIndexScaleV2` it renders the backdrop and chart unwrapped, as
 * before the shared scale.
 *
 * @internal
 */
export const FullscreenChartLayer = ({ children }: { children: ReactNode }) => {
  const theme = useTheme();
  const scaleV2 = useFeatureFlag('zIndexScaleV2');
  if (!scaleV2) {
    return (
      <>
        <ChartBackground />
        {children}
      </>
    );
  }
  return (
    <div css={{ position: 'relative', zIndex: getZIndex(theme, 'modal') }}>
      <ChartBackground />
      {children}
    </div>
  );
};
