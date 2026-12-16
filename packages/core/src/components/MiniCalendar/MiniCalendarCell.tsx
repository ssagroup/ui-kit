import { useTheme } from '@emotion/react';

import Tooltip from '@components/Tooltip';
import TooltipTrigger from '@components/TooltipTrigger';
import TooltipContent from '@components/TooltipContent';

import { MiniCalendarEvent } from './types';
import * as S from './styles';

/** Dots shown per day; the rest are only in the tooltip. */
const MAX_DOTS = 2;

interface MiniCalendarCellProps {
  date: string;
  day: number;
  ariaLabel: string;
  events: MiniCalendarEvent[];
  look: S.CellLook;
  isOutOfMonth: boolean;
  isToday: boolean;
  /** `undefined` when the calendar has no selection, so no aria-pressed. */
  isSelected?: boolean;
  tabIndex: number;
  onClick?: (date: string, events: MiniCalendarEvent[]) => void;
}

const textOf = (node: unknown) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : '';

/** Screen-reader text for the events, from their plain-text labels/values. */
const describeEvents = (events: MiniCalendarEvent[]) => {
  if (!events.length) return '';
  const items = events
    .map((event) => [textOf(event.label), textOf(event.value)].join(' ').trim())
    .filter(Boolean);
  const count = `${events.length} ${events.length === 1 ? 'event' : 'events'}`;
  return items.length ? `, ${count}: ${items.join(', ')}` : `, ${count}`;
};

const EventsTooltip = ({ events }: { events: MiniCalendarEvent[] }) => {
  const theme = useTheme();
  return (
    <TooltipContent css={S.tooltip(theme)}>
      {events.map((event) => {
        const color = S.resolveEventColor(theme, event.color);
        return (
          <div key={event.id} css={S.tooltipRow}>
            {event.icon != null && (
              <span css={S.tooltipIcon(color)}>{event.icon}</span>
            )}
            <span css={S.tooltipLabel(theme)}>{event.label}</span>
            {event.value != null && (
              <span css={S.tooltipValue(theme)}>{event.value}</span>
            )}
          </div>
        );
      })}
    </TooltipContent>
  );
};

/**
 * One day of the grid. Days of the shown month are buttons; padding days of
 * the neighbouring months are plain, info-only spans. Days with events get
 * the hover tooltip. Keys are handled on the grid and focus is moved by
 * `data-date` lookup: TooltipTrigger replaces the child's ref and onKeyDown
 * with its own.
 */
export const MiniCalendarCell = ({
  date,
  day,
  ariaLabel,
  events,
  look,
  isOutOfMonth,
  isToday,
  isSelected,
  tabIndex,
  onClick,
}: MiniCalendarCellProps) => {
  const theme = useTheme();
  const filled = look === 'today' || look === 'selected';
  const interactive = !isOutOfMonth;

  const content = (
    <>
      <span>{day}</span>
      {events.length > 0 && (
        <span css={S.dots} aria-hidden>
          {events.slice(0, MAX_DOTS).map((event) => (
            <span
              key={event.id}
              data-testid="mini-calendar-dot"
              css={S.dot(
                theme,
                S.resolveEventColor(theme, event.color),
                filled,
              )}
            />
          ))}
        </span>
      )}
    </>
  );

  const cellCss = S.cell(theme, look, isOutOfMonth, interactive);

  const cell = interactive ? (
    <button
      type="button"
      css={cellCss}
      data-date={date}
      aria-label={`${ariaLabel}${describeEvents(events)}`}
      aria-current={isToday ? 'date' : undefined}
      aria-pressed={isSelected}
      tabIndex={tabIndex}
      onClick={() => onClick?.(date, events)}>
      {content}
    </button>
  ) : (
    <span css={cellCss} data-date={date}>
      {content}
    </span>
  );

  if (!events.length) return cell;

  return (
    <Tooltip
      enableHover
      enableClick={false}
      placement="bottom-start"
      color="white"
      hasShadow={false}
      hasBorder={false}
      hasArrow={false}
      offsetOptions={4}>
      <TooltipTrigger>{cell}</TooltipTrigger>
      <EventsTooltip events={events} />
    </Tooltip>
  );
};
