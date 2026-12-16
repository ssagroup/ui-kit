import { DateTime } from 'luxon';

import { MiniCalendarWeekday } from './types';

/** Rows in the grid. Fixed so the card keeps its height between months. */
export const ROWS = 6;

export interface GridCell {
  /** `'yyyy-MM-dd'` */
  date: string;
  day: number;
  weekday: MiniCalendarWeekday;
  isOutOfMonth: boolean;
}

/** Start of the month that `month` (`yyyy-MM` or `yyyy-MM-dd`) falls in. */
export const parseMonth = (month: string): DateTime => {
  const parsed = DateTime.fromISO(month);
  return (parsed.isValid ? parsed : DateTime.local()).startOf('month');
};

/** Weekdays in column order, starting at `weekStartsOn`. */
export const getWeekdayOrder = (
  weekStartsOn: MiniCalendarWeekday,
): MiniCalendarWeekday[] =>
  Array.from(
    { length: 7 },
    (_, i) => (((weekStartsOn - 1 + i) % 7) + 1) as MiniCalendarWeekday,
  );

/** 6 weeks of cells covering `monthStart`, padded with neighbouring days. */
export const getMonthGrid = (
  monthStart: DateTime,
  weekStartsOn: MiniCalendarWeekday,
): GridCell[] => {
  const lead = (monthStart.weekday - weekStartsOn + 7) % 7;
  const first = monthStart.minus({ days: lead });
  return Array.from({ length: ROWS * 7 }, (_, i) => {
    const dt = first.plus({ days: i });
    return {
      date: dt.toISODate() as string,
      day: dt.day,
      weekday: dt.weekday as MiniCalendarWeekday,
      isOutOfMonth: dt.month !== monthStart.month,
    };
  });
};

/** Narrow weekday label ("M", "T"…) in `locale`. */
export const getWeekdayLabel = (weekday: MiniCalendarWeekday, locale: string) =>
  // 2024-01-01 is a Monday.
  DateTime.fromObject({ year: 2024, month: 1, day: weekday })
    .setLocale(locale)
    .toFormat('ccccc');
