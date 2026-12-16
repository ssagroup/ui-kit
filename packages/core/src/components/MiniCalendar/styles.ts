import { css, Theme } from '@emotion/react';

import { ColorsKeys } from '@global-types/emotion';

import { MiniCalendarEventColor, MiniCalendarPaletteColor } from './types';

/**
 * The design's event dot palette (Figma "Event Dot"). Keys can be passed as
 * an event `color`; theme keys and CSS colours work too.
 */
export const MINI_CALENDAR_EVENT_COLORS: Record<
  MiniCalendarPaletteColor,
  string
> = {
  pink: '#F463EA',
  violet: '#BE49EC',
  purple: '#9260FC',
  darkBlue: '#5B8DEC',
  blue: '#4CBFFD',
  cyan: '#62E1F7',
  darkGreen: '#2CBB97',
  middleGreen: '#5FC855',
  lightGreen: '#99E176',
  limeGreen: '#CEEC83',
  yellow: '#F9F789',
  lightOrange: '#FDE47D',
  middleOrange: '#FDC67D',
  darkOrange: '#FFA069',
  red: '#FF7379',
};

export const resolveEventColor = (
  theme: Theme,
  color: MiniCalendarEventColor,
): string =>
  MINI_CALENDAR_EVENT_COLORS[color as MiniCalendarPaletteColor] ??
  (theme.colors[color as ColorsKeys] as string | undefined) ??
  color;

const CELL = 40;
const GAP = 2;

export const card = (theme: Theme) => css`
  box-sizing: border-box;
  width: 332px;
  padding: 0 20px 24px;
  border-radius: 20px;
  background: ${theme.colors.white};
  box-shadow: 0 10px 40px ${theme.colors.greyShadow};
`;

export const header = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 4px 8px;
`;

export const title = (theme: Theme) => css`
  display: flex;
  gap: 8px;
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 20px;
  color: ${theme.colors.greyDarker};
  white-space: nowrap;
`;

export const controls = css`
  display: flex;
  align-items: center;
  gap: 24px;
  height: 32px;
`;

export const arrow = (theme: Theme) => css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: none;
  cursor: pointer;
  &:hover {
    background: ${theme.palette.secondary.light};
  }
  &:focus-visible {
    outline: 2px solid ${theme.palette.primary.main};
    outline-offset: 1px;
  }
`;

export const grid = (columns: number) => css`
  display: grid;
  grid-template-columns: repeat(${columns}, minmax(${CELL}px, 1fr));
  column-gap: ${GAP}px;
`;

export const weekdays = css`
  margin-bottom: 8px;
`;

export const weekday = (theme: Theme) => css`
  display: flex;
  align-items: center;
  justify-content: center;
  height: ${CELL}px;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  color: ${theme.colors.greyDarker80};
  user-select: none;
`;

export const days = css`
  row-gap: ${GAP}px;
`;

export type CellLook = 'default' | 'weekend' | 'today' | 'selected';

/** Text colour of weekend / non-working days ("label/tertiary"). */
const WEEKEND_TEXT = 'rgba(43, 45, 49, 0.64)';
/** Hover fill ("datepicker/fill/range"): blueLighter at 16%. */
const HOVER_FILL = 'rgba(117, 153, 222, 0.16)';

export const cell = (
  theme: Theme,
  look: CellLook,
  isOutOfMonth: boolean,
  interactive: boolean,
) => {
  const filled = look === 'today' || look === 'selected';
  const background = {
    default: 'transparent',
    weekend: theme.palette.secondary.light,
    today: theme.palette.primary.main,
    selected: theme.colors.blueLighter,
  }[look];
  let color: string = theme.colors.greyDarker as string;
  if (filled) color = theme.colors.white as string;
  else if (isOutOfMonth) color = theme.colors.grey as string;
  else if (look === 'weekend') color = WEEKEND_TEXT;

  return css`
    position: relative;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    height: ${CELL}px;
    min-width: 0;
    margin: 0;
    padding: 10px 0 0;
    border: none;
    border-radius: 6px;
    background: ${background};
    color: ${color};
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    line-height: 18px;
    user-select: none;

    /* The global colour reset would paint the day number dark otherwise. */
    & > span {
      color: inherit;
    }

    ${interactive &&
    css`
      cursor: pointer;
      transition: background-color 200ms ease-out;
      ${!filled &&
      css`
        &:hover {
          background: ${HOVER_FILL};
          color: ${theme.colors.greyDarker};
        }
      `}
      /* Click feedback: flashes the selected fill, then fades back. */
      &:active {
        background: ${theme.colors.blueLighter};
        color: ${theme.colors.white};
        transition: none;
      }
      &:focus-visible {
        outline: 2px solid ${theme.palette.primary.main};
        outline-offset: 1px;
      }
      @media (prefers-reduced-motion: reduce) {
        transition: none;
      }
    `}
  `;
};

export const dots = css`
  position: absolute;
  top: 30px;
  left: 50%;
  display: flex;
  gap: 4px;
  transform: translateX(-50%);
`;

/**
 * A 4px event dot. On a filled (today / selected) day it turns into a white
 * ring so it reads on blue whatever the event colour.
 */
export const dot = (theme: Theme, color: string, onFilled: boolean) => css`
  box-sizing: border-box;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  ${onFilled
    ? css`
        border: 1px solid ${theme.colors.white};
      `
    : css`
        background: ${color};
      `}
`;

export const tooltip = (theme: Theme) => css`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 200px;
  padding: 4px 8px;
  border-radius: 8px;
  box-shadow: 0 10px 40px ${theme.colors.greyShadow24};
`;

export const tooltipRow = css`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 3px 0;
`;

export const tooltipIcon = (color: string) => css`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: ${color};
`;

export const tooltipLabel = (theme: Theme) => css`
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: ${theme.colors.greyDarker};
  white-space: nowrap;
`;

export const tooltipValue = (theme: Theme) => css`
  margin-left: auto;
  padding-left: 12px;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  color: ${theme.colors.greyDarker80};
  text-align: right;
  white-space: nowrap;
`;
