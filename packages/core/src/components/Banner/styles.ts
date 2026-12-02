import { css, Theme } from '@emotion/react';

import { ColorsKeys } from '@global-types/emotion';
import { getReadableColor } from '@utils/colorUtils';

import { BannerColor } from './types';

/** Height of a one-line banner. */
export const HEIGHT = 48;
/** Size of the action buttons and of the close button. */
export const CONTROL_SIZE = 32;
export const ICON_SIZE = 20;
export const CLOSE_ICON_SIZE = 24;

export type ColorTokens = {
  background: string;
  /** Text, icon, text-button and close-button colour. */
  foreground: string;
};

/**
 * Resolves `color` to the banner's two colours. The presets follow the design
 * tokens; a theme key or CSS colour gets a foreground picked for contrast.
 */
export const resolveColors = (
  theme: Theme,
  color: BannerColor,
): ColorTokens => {
  switch (color) {
    case 'primary':
    case 'success':
    case 'warning':
    case 'error':
      return {
        background:
          theme.palette[color as 'primary' | 'success' | 'warning' | 'error']
            .main,
        foreground: theme.colors.white!,
      };
    case 'secondary':
      return {
        background: theme.palette.secondary.main,
        foreground: theme.colors.greyDarker!,
      };
    default: {
      const background = (theme.colors[color as ColorsKeys] as string) ?? color;
      return {
        background,
        foreground: getReadableColor(
          background,
          theme.colors.greyDarker!,
          theme.colors.white!,
        ),
      };
    }
  }
};

export const root = (
  theme: Theme,
  colors: ColorTokens,
  width: string | number,
) => css`
  display: flex;
  align-items: center;
  gap: 16px;
  box-sizing: border-box;
  width: ${typeof width === 'number' ? `${width}px` : width};
  min-height: ${HEIGHT}px;
  padding: 8px 40px;
  background: ${colors.background};
  color: ${colors.foreground};
  font-size: 14px;
  line-height: 18px;
  font-weight: 600;

  /* The global reset colours every element, so the parts inherit explicitly. */
  & [data-banner-part],
  & [data-banner-part] svg,
  & [data-banner-part] svg * {
    color: inherit;
  }

  ${theme.mediaQueries.upToMd} {
    padding: 8px 16px;
  }
`;

/**
 * Empty box as wide as the close button, on the left. It keeps the content
 * centred on the banner rather than on the space left of the close button.
 */
export const closeSpacer = (theme: Theme) => css`
  flex-shrink: 0;
  width: ${CONTROL_SIZE}px;

  ${theme.mediaQueries.upToMd} {
    display: none;
  }
`;

/** Message and actions: centred on desktop, spread apart on mobile. */
export const content = (theme: Theme) => css`
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  column-gap: 24px;
  row-gap: 4px;
  min-width: 0;

  ${theme.mediaQueries.upToMd} {
    justify-content: space-between;
  }
`;

/** Narrowest a cut message gets before the actions move to the next line. */
const TRUNCATE_MIN_WIDTH = 120;

export const message = (truncate: boolean) => css`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;

  ${truncate &&
  css`
    /* Takes the room left by the actions, up to its full length. */
    flex: 1 1 0;
    min-width: min(${TRUNCATE_MIN_WIDTH}px, 100%);
    max-width: max-content;
  `}
`;

export const text = (truncate: boolean) =>
  truncate
    ? css`
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      `
    : css`
        min-width: 0;
        overflow-wrap: anywhere;
      `;

/** Tooltip trigger around a cut message: lets the message shrink inside it. */
export const truncateTrigger = css`
  display: flex;
  min-width: 0;
`;

export const icon = css`
  display: inline-flex;
  flex-shrink: 0;
`;

export const actions = css`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 16px;
`;

/** Shared box of the action buttons and the close button. */
const control = (colors: ColorTokens) => css`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: ${CONTROL_SIZE}px;
  margin: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: ${colors.foreground};
  font: inherit;
  text-decoration: none;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${colors.foreground};
    outline-offset: 2px;
  }
`;

/** Hover of the text button and the close button: a light wash of the text colour. */
const transparentHover = (colors: ColorTokens) => css`
  &:hover {
    background: color-mix(in srgb, ${colors.foreground} 14%, transparent);
  }
`;

export const actionButton = (
  theme: Theme,
  colors: ColorTokens,
  kind: 'main' | 'secondary',
) => css`
  ${control(colors)}
  padding: 0 12px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  white-space: nowrap;

  ${kind === 'main'
    ? css`
        background: ${theme.colors.white};
        color: ${theme.colors.greyDarker};

        &:hover {
          background: ${theme.palette.secondary.light};
        }
      `
    : transparentHover(colors)}
`;

export const closeButton = (colors: ColorTokens) => css`
  ${control(colors)}
  ${transparentHover(colors)}
  width: ${CONTROL_SIZE}px;
  padding: 0;
`;
