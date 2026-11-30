import { useTheme } from '@emotion/react';
import { useFeatureFlag } from '@contexts/FeatureFlags';
import { resolveZIndex, ZIndexLayer } from './zIndex';

/**
 * Kit-internal: the z-index for a layer, honouring `zIndexScaleV2`. Flag off,
 * returns `legacy` — the value the component had before the shared scale
 * (`undefined` for none) — so apps that have not opted in are unchanged.
 *
 * @internal
 */
export const useZIndex = <Legacy extends number | undefined>(
  layer: ZIndexLayer,
  legacy: Legacy,
): number | Legacy => {
  const theme = useTheme();
  return resolveZIndex(theme, layer, useFeatureFlag('zIndexScaleV2'), legacy);
};
