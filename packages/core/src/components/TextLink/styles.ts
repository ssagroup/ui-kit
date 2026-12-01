import { css, Theme } from '@emotion/react';

import { ColorsKeys } from '@global-types/emotion';
import { darkenColor } from '@utils/colorUtils';

import { TextLinkColor, TextLinkSize } from './types';

type SizeTokens = {
  /** Height of the link box, which the focus ring outlines. */
  height: number;
  gap: number;
  iconSize: number;
  fontSize: number;
  lineHeight: number;
  /** Distance of the underline from the bottom of the text line box. */
  underlineBottom: number;
};

export const SIZES: Record<TextLinkSize, SizeTokens> = {
  small: {
    height: 20,
    gap: 6,
    iconSize: 16,
    fontSize: 12,
    lineHeight: 16,
    underlineBottom: 0,
  },
  medium: {
    height: 24,
    gap: 4,
    iconSize: 18,
    fontSize: 14,
    lineHeight: 18,
    underlineBottom: 1,
  },
  large: {
    height: 32,
    gap: 6,
    iconSize: 20,
    fontSize: 16,
    lineHeight: 24,
    underlineBottom: 2,
  },
};

/** The underline is 2px wider than the text on each side. */
const UNDERLINE_OVERHANG = 2;

/** Strength of the underline at rest, relative to the text colour. */
const UNDERLINE_OPACITY = 0.4;

export type ColorTokens = {
  default: string;
  /** Hover and keyboard focus. */
  hover: string;
  disabled: string;
};

/**
 * Resolves `color` to the link's three colours. The presets follow the
 * design tokens; a theme key or CSS colour darkens on hover and turns half
 * transparent when disabled.
 */
export const resolveColors = (
  theme: Theme,
  color: TextLinkColor,
): ColorTokens => {
  switch (color) {
    case 'primary':
      return {
        default: theme.palette.primary.main,
        hover: theme.palette.primary.dark,
        disabled: theme.palette.primary.light,
      };
    case 'neutral':
      return {
        default: theme.colors.greyDarker80!,
        hover: theme.colors.greyDarker!,
        disabled: theme.colors.grey!,
      };
    default: {
      const custom = (theme.colors[color as ColorsKeys] as string) ?? color;
      return {
        default: custom,
        hover: darkenColor(custom, 0.15),
        disabled: `color-mix(in srgb, ${custom} 50%, transparent)`,
      };
    }
  }
};

export const root = (
  theme: Theme,
  size: TextLinkSize,
  colors: ColorTokens,
  disabled: boolean,
) => {
  const s = SIZES[size];
  return css`
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
    gap: ${s.gap}px;
    min-height: ${s.height}px;
    max-width: 100%;
    box-sizing: border-box;
    border-radius: 6px;
    font-size: ${s.fontSize}px;
    line-height: ${s.lineHeight}px;
    font-weight: 500;
    text-decoration: none;
    color: ${disabled ? colors.disabled : colors.default};
    cursor: ${disabled ? 'default' : 'pointer'};

    /* The global reset colours every element, so the parts inherit explicitly. */
    & [data-text-link-part],
    & [data-text-link-part] svg,
    & [data-text-link-part] svg * {
      color: inherit;
    }

    ${!disabled &&
    css`
      &:hover,
      &:focus-visible {
        color: ${colors.hover};
      }

      &:hover [data-text-link-text]::after,
      &:focus-visible [data-text-link-text]::after {
        opacity: 1;
      }
    `}

    &:focus-visible {
      outline: 1px solid ${theme.colors.blue};
      outline-offset: 0;
    }
  `;
};

export const text = (size: TextLinkSize, underline: boolean) => css`
  position: relative;
  min-width: 0;

  ${underline &&
  css`
    &::after {
      content: '';
      position: absolute;
      left: -${UNDERLINE_OVERHANG}px;
      right: -${UNDERLINE_OVERHANG}px;
      bottom: ${SIZES[size].underlineBottom}px;
      height: 1px;
      /* The text colour, softened; full strength on hover and focus. */
      background: currentColor;
      opacity: ${UNDERLINE_OPACITY};
      pointer-events: none;
    }
  `}
`;

export const icon = css`
  display: inline-flex;
  flex-shrink: 0;
`;
