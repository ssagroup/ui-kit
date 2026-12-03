import { css, Theme } from '@emotion/react';

import { ColorsKeys } from '@global-types/emotion';
import { tintColor } from '@utils/colorUtils';

import { EmptyStateProps, EmptyStateSize } from './types';

/** Circle, icon and text sizes per `size`. The large circle is the design's. */
export const SIZES: Record<
  EmptyStateSize,
  {
    circle: number;
    icon: number;
    title: number;
    description: number;
    gap: number;
  }
> = {
  small: { circle: 64, icon: 32, title: 14, description: 12, gap: 12 },
  medium: { circle: 88, icon: 44, title: 16, description: 14, gap: 16 },
  large: { circle: 120, icon: 60, title: 16, description: 14, gap: 16 },
};

/** Share of the colour in the circle tint; the rest is white. */
const CIRCLE_TINT = 0.12;
/** Share of the theme blue in the default icon colour. */
const DEFAULT_ICON_TINT = 0.45;

/** Widest the description gets before it wraps, so lines stay readable. */
const DESCRIPTION_MAX_WIDTH = 400;

export type ColorTokens = { circle: string; icon: string };

/** Resolves `color` to the circle and icon colours. */
export const resolveColors = (
  theme: Theme,
  color: EmptyStateProps['color'],
): ColorTokens => {
  if (color === undefined) {
    return {
      circle: theme.colors.greyLighter!,
      icon: tintColor(theme.colors.blue!, DEFAULT_ICON_TINT),
    };
  }
  const icon = (theme.colors[color as ColorsKeys] as string) ?? color;
  return { circle: tintColor(icon, CIRCLE_TINT), icon };
};

export const root = (size: EmptyStateSize) => css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${SIZES[size].gap}px;
  text-align: center;
`;

export const circle = (size: EmptyStateSize, colors: ColorTokens) => css`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${SIZES[size].circle}px;
  height: ${SIZES[size].circle}px;
  border-radius: 50%;
  background: ${colors.circle};
  color: ${colors.icon};

  /* The global reset colours every element, so the icon inherits explicitly. */
  & svg,
  & svg * {
    color: inherit;
  }
`;

export const text = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
`;

export const title = (theme: Theme, size: EmptyStateSize) => css`
  margin: 0;
  font-size: ${SIZES[size].title}px;
  line-height: 1.375;
  font-weight: 600;
  color: ${theme.colors.greyDarker};

  & > h1,
  & > h2,
  & > h3,
  & > h4,
  & > h5,
  & > h6 {
    margin: 0;
    font: inherit;
  }
`;

export const description = (theme: Theme, size: EmptyStateSize) => css`
  margin: 0;
  max-width: ${DESCRIPTION_MAX_WIDTH}px;
  font-size: ${SIZES[size].description}px;
  line-height: 1.43;
  font-weight: 400;
  color: ${theme.colors.greyDarker80};
`;

export const actions = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;
