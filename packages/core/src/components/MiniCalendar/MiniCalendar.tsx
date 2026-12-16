import { forwardRef, KeyboardEvent, useMemo, useRef } from 'react';
import { useTheme } from '@emotion/react';
import { useMergeRefs } from '@floating-ui/react';
import { DateTime } from 'luxon';

import Icon from '@components/Icon';

import {
  MiniCalendarDay,
  MiniCalendarProps,
  MiniCalendarWeekday,
} from './types';
import { MiniCalendarCell } from './MiniCalendarCell';
import {
  getMonthGrid,
  getWeekdayLabel,
  getWeekdayOrder,
  parseMonth,
} from './utils';
import * as S from './styles';

const DEFAULT_WEEKEND: MiniCalendarProps['weekendDays'] = [6, 7];

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

/**
 * MiniCalendar - A month card with event dots on its days, for dashboards.
 *
 * Each day shows up to two coloured dots for its events; hovering a day
 * lists all of them in a tooltip (icon, label, value). Clicking a day of the
 * shown month calls `onDayClick` with its date and events, e.g. to open a
 * modal with the day preselected. Days of the neighbouring months that pad
 * the grid are info only and not clickable.
 *
 * ### Data
 * Pass `days` as `{ date: 'yyyy-MM-dd', events, nonWorking }` entries; dates
 * without an entry are plain days. Event `color` takes a key of
 * `MINI_CALENDAR_EVENT_COLORS` (the design's dot palette), a theme colour
 * key or a CSS colour. All dates are plain `yyyy-MM-dd` strings, so there are
 * no time-zone shifts; pin `today` when the user's day differs from the
 * browser's.
 *
 * ### Month and selection
 * The month is controlled: `month` + `onMonthChange` (`yyyy-MM`), so the
 * app can load events per month. `selectedDate` highlights a day; leave it
 * out when a click only opens something. A click flashes the day either way.
 *
 * ### Week
 * `weekStartsOn` sets the first column (Monday by default) and `weekendDays`
 * the greyed weekdays (Sat/Sun by default). `nonWorking` greys out single
 * dates such as holidays. `view="workweek"` hides the weekend columns.
 *
 * ### Size
 * The card is 332px wide, as in the design, and always shows 6 weeks so its
 * height does not change between months. Set a width (`css`, `className` or
 * `style`) to resize it; the columns stretch to fill.
 *
 * ### Accessibility
 * Days are buttons labelled with the full date and their events, with
 * `aria-current="date"` on today and `aria-pressed` when `selectedDate` is
 * passed. The grid is one tab stop; arrow keys move between days.
 *
 * @category Components
 * @subcategory Data display
 * @example
 * ```tsx
 * const [month, setMonth] = useState('2026-12');
 *
 * <MiniCalendar
 *   month={month}
 *   onMonthChange={setMonth}
 *   days={[
 *     {
 *       date: '2026-12-15',
 *       events: [
 *         { id: 1, label: 'Working Time', value: '4:00', color: 'darkBlue' },
 *         { id: 2, label: 'Vacation', value: '4:00', color: 'darkOrange' },
 *       ],
 *     },
 *     { date: '2026-12-25', nonWorking: true },
 *   ]}
 *   onDayClick={(date) => openLogTimeModal(date)}
 * />
 * ```
 */
export const MiniCalendar = forwardRef<HTMLDivElement, MiniCalendarProps>(
  function MiniCalendar(props, ref) {
    const {
      month,
      onMonthChange,
      days,
      selectedDate,
      onDayClick,
      view = 'week',
      weekStartsOn = 1,
      weekendDays = DEFAULT_WEEKEND,
      today: todayProp,
      locale = 'en-US',
      ...rest
    } = props;
    const theme = useTheme();
    const rootRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMergeRefs([rootRef, ref]);

    const monthStart = useMemo(() => parseMonth(month), [month]);
    const today = todayProp ?? (DateTime.local().toISODate() as string);
    const weekend = useMemo(() => new Set(weekendDays), [weekendDays]);

    const columns = useMemo(
      () =>
        getWeekdayOrder(weekStartsOn).filter(
          (weekday) => view === 'week' || !weekend.has(weekday),
        ),
      [weekStartsOn, view, weekend],
    );
    const shown = useMemo(() => new Set(columns), [columns]);

    const cells = useMemo(
      () =>
        getMonthGrid(monthStart, weekStartsOn).filter((cell) =>
          shown.has(cell.weekday),
        ),
      [monthStart, weekStartsOn, shown],
    );

    const byDate = useMemo(() => {
      const map = new Map<string, MiniCalendarDay>();
      days?.forEach((day) => map.set(day.date, day));
      return map;
    }, [days]);

    // Roving tab stop: the selected day, else today, else the 1st — if shown.
    const focusable = cells.filter((cell) => !cell.isOutOfMonth);
    const tabStop =
      [selectedDate, today].find((date) =>
        focusable.some((cell) => cell.date === date),
      ) ?? focusable[0]?.date;

    const focusDate = (date: string) =>
      rootRef.current
        ?.querySelector<HTMLButtonElement>(`button[data-date="${date}"]`)
        ?.focus();

    // Delegated from the grid: a day's own onKeyDown would be replaced by
    // TooltipTrigger's on days with events.
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      const from = (event.target as HTMLElement).closest<HTMLElement>(
        'button[data-date]',
      )?.dataset.date;
      if (!from) return;
      let target: string | undefined;
      if (event.key === 'Home') target = focusable[0]?.date;
      else if (event.key === 'End') target = focusable.at(-1)?.date;
      else if (event.key in KEY_STEPS) {
        const step = KEY_STEPS[event.key];
        // Steps by date, skipping hidden weekend columns in the workweek view.
        let dt = DateTime.fromISO(from).plus({ days: step });
        while (
          !shown.has(dt.weekday as MiniCalendarWeekday) &&
          dt.hasSame(monthStart, 'month')
        )
          dt = dt.plus({ days: Math.sign(step) });
        if (dt.hasSame(monthStart, 'month')) target = dt.toISODate() as string;
      }
      if (target) {
        event.preventDefault();
        focusDate(target);
      }
    };

    const localized = monthStart.setLocale(locale);
    const changeMonth = (delta: number) =>
      onMonthChange(monthStart.plus({ months: delta }).toFormat('yyyy-MM'));

    return (
      <div ref={mergedRef} css={S.card(theme)} {...rest}>
        <div css={S.header}>
          <h3 css={S.title(theme)} aria-live="polite">
            <span>{localized.toFormat('LLLL')}</span>
            <span>{localized.toFormat('yyyy')}</span>
          </h3>
          <div css={S.controls}>
            <button
              type="button"
              css={S.arrow(theme)}
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}>
              <Icon
                name="caret-left"
                size={18}
                color={theme.colors.greyDarker}
              />
            </button>
            <button
              type="button"
              css={S.arrow(theme)}
              aria-label="Next month"
              onClick={() => changeMonth(1)}>
              <Icon
                name="caret-right"
                size={18}
                color={theme.colors.greyDarker}
              />
            </button>
          </div>
        </div>

        <div css={[S.grid(columns.length), S.weekdays]} aria-hidden>
          {columns.map((weekday) => (
            <span key={weekday} css={S.weekday(theme)}>
              {getWeekdayLabel(weekday, locale)}
            </span>
          ))}
        </div>

        {/* Only delegates keys from the day buttons inside. */}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
        <div css={[S.grid(columns.length), S.days]} onKeyDown={handleKeyDown}>
          {cells.map((cell) => {
            const day = byDate.get(cell.date);
            const isToday = cell.date === today;
            const isSelected = !cell.isOutOfMonth && cell.date === selectedDate;
            let look: S.CellLook = 'default';
            if (!cell.isOutOfMonth && isToday) look = 'today';
            else if (isSelected) look = 'selected';
            else if (weekend.has(cell.weekday) || day?.nonWorking)
              look = 'weekend';

            return (
              <MiniCalendarCell
                key={cell.date}
                date={cell.date}
                day={cell.day}
                ariaLabel={DateTime.fromISO(cell.date)
                  .setLocale(locale)
                  .toLocaleString(DateTime.DATE_HUGE)}
                events={day?.events ?? []}
                look={look}
                isOutOfMonth={cell.isOutOfMonth}
                isToday={isToday}
                isSelected={selectedDate === undefined ? undefined : isSelected}
                tabIndex={cell.date === tabStop ? 0 : -1}
                onClick={onDayClick}
              />
            );
          })}
        </div>
      </div>
    );
  },
);
