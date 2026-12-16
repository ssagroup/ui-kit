import { HTMLAttributes, ReactNode } from 'react';

import { ColorsKeys } from '@global-types/emotion';

/** Weekday number, luxon style: 1 = Monday … 7 = Sunday. */
export type MiniCalendarWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Colour of an event dot: a key of {@link MINI_CALENDAR_EVENT_COLORS} (the
 * design's dot palette), any theme colour key (e.g. `'purpleVivid'`) or a CSS
 * colour (e.g. `'#ff8a00'`).
 */
export type MiniCalendarEventColor =
  | MiniCalendarPaletteColor
  | ColorsKeys
  | (string & {});

/** Name of a colour in the design's event dot palette. */
export type MiniCalendarPaletteColor =
  | 'pink'
  | 'violet'
  | 'purple'
  | 'darkBlue'
  | 'blue'
  | 'cyan'
  | 'darkGreen'
  | 'middleGreen'
  | 'lightGreen'
  | 'limeGreen'
  | 'yellow'
  | 'lightOrange'
  | 'middleOrange'
  | 'darkOrange'
  | 'red';

/** One event on a day: a dot in the cell and a row in the hover tooltip. */
export interface MiniCalendarEvent {
  /** React key, unique within the day. */
  id: string | number;
  /** Tooltip row text, e.g. "Working Time". */
  label: ReactNode;
  /** Dot colour; also fills the circle behind `icon`. */
  color: MiniCalendarEventColor;
  /**
   * Tooltip row icon, shown in a 24px circle filled with `color`, e.g.
   * `<Icon name="clock" color="white" size={16} />`. Omitted → no icon.
   */
  icon?: ReactNode;
  /** Right-aligned tooltip value, e.g. "4:00". */
  value?: ReactNode;
}

/** Data for one date. Dates without an entry render as plain days. */
export interface MiniCalendarDay {
  /** ISO date, `'yyyy-MM-dd'` (no time, no time zone). */
  date: string;
  /** The first two show as dots; all of them show in the hover tooltip. */
  events?: MiniCalendarEvent[];
  /**
   * Greys the date out like a weekend, e.g. a public holiday. It stays
   * clickable.
   */
  nonWorking?: boolean;
}

/** Columns of a {@link MiniCalendar}. */
export type MiniCalendarView = 'week' | 'workweek';

/**
 * Props of {@link MiniCalendar}, a month card with event dots per day.
 */
export interface MiniCalendarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange'
> {
  /** Shown month: `'yyyy-MM'`, or any `'yyyy-MM-dd'` date inside it. */
  month: string;
  /** Called by the previous/next arrows with the new month, `'yyyy-MM'`. */
  onMonthChange: (month: string) => void;
  /** Days with events or a non-working flag, in any order. */
  days?: MiniCalendarDay[];
  /** Highlighted day, `'yyyy-MM-dd'`. `null` or omitted → none. */
  selectedDate?: string | null;
  /**
   * Called when a day of the shown month is clicked, with its date and
   * events. Days of the neighbouring months are not clickable.
   */
  onDayClick?: (date: string, events: MiniCalendarEvent[]) => void;
  /**
   * `week` shows 7 columns; `workweek` hides the `weekendDays` columns.
   * @default 'week'
   */
  view?: MiniCalendarView;
  /**
   * First column of the week, 1 = Monday … 7 = Sunday.
   * @default 1
   */
  weekStartsOn?: MiniCalendarWeekday;
  /**
   * Weekdays greyed out as weekend, and hidden in the `workweek` view.
   * @default [6, 7]
   */
  weekendDays?: MiniCalendarWeekday[];
  /**
   * Today, `'yyyy-MM-dd'`. Pin it for tests, or for a company time zone
   * that differs from the browser's.
   * @default the browser's local date
   */
  today?: string;
  /**
   * Locale of the month name and weekday letters.
   * @default 'en-US'
   */
  locale?: string;
}
