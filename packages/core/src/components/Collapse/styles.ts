import { css, Theme } from '@emotion/react';

import { ColorsKeys } from '@global-types/emotion';
import { getReadableColor } from '@utils/colorUtils';

import { CollapseHeaderColor, CollapseSize } from './types';

/** Corner radius of the card. The header inherits it, so one override works. */
export const RADIUS = 20;
/** Open/close animation length, in ms. Also when closed content unmounts. */
export const DURATION = 200;

type SizeTokens = {
  /** Header height and vertical/horizontal padding. */
  height: number;
  padding: number;
  /** Title font size / line height. */
  titleSize: number;
  titleLine: number;
  /** Leading icon and chevron. */
  iconSize: number;
  /** Body font size / line height. */
  bodySize: number;
  bodyLine: number;
};

/** Per-size values from the design. Medium keeps the large title on purpose. */
export const SIZES: Record<CollapseSize, SizeTokens> = {
  large: {
    height: 80,
    padding: 24,
    titleSize: 20,
    titleLine: 28,
    iconSize: 24,
    bodySize: 16,
    bodyLine: 24,
  },
  medium: {
    height: 64,
    padding: 16,
    titleSize: 20,
    titleLine: 28,
    iconSize: 24,
    bodySize: 14,
    bodyLine: 18,
  },
  small: {
    height: 52,
    padding: 16,
    titleSize: 16,
    titleLine: 20,
    iconSize: 20,
    bodySize: 12,
    bodyLine: 16,
  },
};

/*
 * A translucent colour as it shows on the white card, so contrast is picked
 * against what the user sees: theme keys like blue6 are 6% alpha, which
 * getReadableColor would otherwise read as solid dark blue.
 */
const overWhite = (color: string): string => {
  const rgba =
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*[,/]\s*([\d.]+)(%?)/i.exec(
      color,
    );
  const hex = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(
    color,
  );
  let channels: number[] | undefined;
  let alpha = 1;
  if (rgba) {
    channels = [rgba[1], rgba[2], rgba[3]].map(Number);
    alpha = Number(rgba[4]) / (rgba[5] ? 100 : 1);
  } else if (hex) {
    channels = [hex[1], hex[2], hex[3]].map((part) => parseInt(part, 16));
    alpha = parseInt(hex[4], 16) / 255;
  }
  if (!channels || alpha >= 1) {
    return color;
  }
  const [r, g, b] = channels.map((c) =>
    Math.round(c * alpha + 255 * (1 - alpha)),
  );
  return `rgb(${r}, ${g}, ${b})`;
};

/** Header fill when open, and the text/icon colour that reads on it. */
export const resolveHeaderColors = (
  theme: Theme,
  color: CollapseHeaderColor,
): { background: string; foreground: string } => {
  const dark = theme.colors.greyDarker as string;
  switch (color) {
    case 'grey':
      return { background: theme.palette.secondary.light, foreground: dark };
    case 'white':
      return { background: theme.colors.white as string, foreground: dark };
    default: {
      const background = (theme.colors[color as ColorsKeys] as string) ?? color;
      return {
        background,
        foreground: getReadableColor(
          overWhite(background),
          dark,
          theme.colors.white as string,
        ),
      };
    }
  }
};

/*
 * The card. The focus ring sits on the whole card, as in the design, and is
 * drawn by an overlay ::after above the header fill, so it never shifts layout.
 */
export const root = (theme: Theme, shadow: boolean) => css`
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  border-radius: ${RADIUS}px;
  background: ${theme.colors.white};
  color: ${theme.colors.greyDarker};
  box-shadow: ${shadow ? `0 10px 40px ${theme.colors.greyShadow}` : 'none'};

  position: relative;

  &:has([data-collapse-toggle]:focus-visible)::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 2;
    border: 1px solid ${theme.palette.primary.main};
    border-radius: inherit;
    pointer-events: none;
  }
`;

export const header = (
  size: CollapseSize,
  open: boolean,
  colors: { background: string; foreground: string },
  theme: Theme,
) => {
  const { height, padding, titleSize, titleLine } = SIZES[size];
  return css`
    position: relative;
    display: flex;
    align-items: center;
    gap: 16px;
    box-sizing: border-box;
    min-height: ${height}px;
    padding: ${padding}px;
    border-radius: inherit;
    ${open &&
    css`
      border-bottom-left-radius: 0;
      border-bottom-right-radius: 0;
    `}
    background: ${open ? colors.background : theme.colors.white};
    color: ${open ? colors.foreground : theme.colors.greyDarker};
    font-size: ${titleSize}px;
    line-height: ${titleLine}px;
    font-weight: 700;
  `;
};

/* Resets the heading so it only carries semantics. */
export const heading = css`
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  font: inherit;
  color: inherit;
`;

/*
 * The toggle button. Its ::after stretches over the whole header, so a click
 * anywhere on the header (chevron included) toggles; the actions sit above it.
 */
export const toggle = css`
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1 1 auto;
  min-width: 0;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  outline: none;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }
`;

/* Every text box sets color: inherit, as the kit's global reset colours each element. */
export const title = css`
  min-width: 0;
  color: inherit;
  overflow-wrap: anywhere;
`;

export const iconSlot = css`
  display: inline-flex;
  flex-shrink: 0;
`;

export const actions = css`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  font-size: 14px;
  line-height: 18px;
  font-weight: 500;
`;

/* Decorative: the click lands on the toggle's stretched ::after beneath it. */
export const chevron = css`
  display: inline-flex;
  flex-shrink: 0;
  pointer-events: none;
`;

/*
 * Grid row 0fr to 1fr animates to the content's own height without measuring
 * it. Overflow is clipped only while closed or animating, so open content can
 * show focus rings and overhanging elements.
 */
export const panel = (open: boolean) => css`
  display: grid;
  grid-template-rows: ${open ? '1fr' : '0fr'};
  transition: grid-template-rows ${DURATION}ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const panelInner = (clip: boolean) => css`
  min-height: 0;
  overflow: ${clip ? 'hidden' : 'visible'};
`;

export const body = (size: CollapseSize) => {
  const { bodySize, bodyLine } = SIZES[size];
  return css`
    padding: 20px;
    color: inherit;
    font-size: ${bodySize}px;
    line-height: ${bodyLine}px;
    font-weight: 500;
  `;
};
