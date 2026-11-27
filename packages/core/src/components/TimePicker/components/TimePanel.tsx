import { KeyboardEvent, useEffect, useId, useRef } from 'react';
import * as S from '../styles';
import type { TimeFormat, TimeHourCycle, TimeParts } from '../types';
import {
  Meridiem,
  TimeRange,
  clampToRange,
  from12Hour,
  getMeridiem,
  getSegmentCount,
  normalizeStep,
  overlapsRange,
  pad,
  to12Hour,
} from '../utils';

type ColumnKey = 'hour' | 'minute' | 'second' | 'meridiem';

interface ColumnOption {
  value: number | Meridiem;
  label: string;
  ariaLabel: string;
  disabled: boolean;
}

interface ColumnDef {
  key: ColumnKey;
  label: string;
  options: ColumnOption[];
  selected?: number | Meridiem;
  /** Option the column scrolls to while nothing is selected. */
  reference: number | Meridiem;
}

/**
 * Props for the internal TimePanel, shared by TimePicker and DatePicker's
 * `showTimePicker`.
 */
export interface TimePanelProps {
  /** Selected time (24-hour). `undefined` = nothing selected. */
  value?: TimeParts;
  /**
   * Time the first pick builds on while nothing is selected, e.g. picking
   * `30` minutes with no value gives `<reference hour>:30`.
   * Defaults to the start of `range`, else midnight.
   */
  referenceValue?: TimeParts;
  /** Fires with the full new time after any cell is picked. */
  onChange: (parts: TimeParts) => void;
  format: TimeFormat;
  hourCycle: TimeHourCycle;
  minuteStep?: number;
  secondStep?: number;
  /** Inclusive bounds; options entirely outside them are disabled. */
  range?: TimeRange;
  /**
   * Replaces the clock's hour list, e.g. `0`–`24` unpadded for a duration.
   * Use with `hourCycle={24}`; hours past 23 are allowed.
   */
  hourOptions?: Array<{ hour: number; label: string }>;
  /**
   * Bump to move focus to the first column (keyboard opening). Any change to
   * a value above 0 focuses it, including on mount; 0 never does.
   */
  focusRequest?: number;
  /** Keys a column does not handle itself (e.g. Escape, Tab) bubble here. */
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  className?: string;
  'data-testid'?: string;
}

const MIDNIGHT: TimeParts = { hour: 0, minute: 0, second: 0 };

const range0To = (count: number, step = 1) =>
  Array.from({ length: Math.ceil(count / step) }, (_, index) => index * step);

/**
 * Scrolls a column so its selected cell sits in the top row, as in Figma.
 * With nothing selected it scrolls to the reference time instead, so a
 * range that starts at 09:00 does not open on a column of disabled hours.
 * Scrolls the column itself: `scrollIntoView` can scroll the whole page.
 */
const scrollSelectedToTop = (
  column: HTMLDivElement | null,
  smooth: boolean,
) => {
  const selected =
    column?.querySelector<HTMLElement>('[aria-selected=true]') ??
    column?.querySelector<HTMLElement>('[data-reference=true]');
  if (!column || !selected) return;
  const top = selected.offsetTop;
  if (typeof column.scrollTo === 'function') {
    column.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  } else {
    column.scrollTop = top;
  }
};

/**
 * TimePanel - scrollable hour / minute / second (and AM/PM) columns.
 *
 * Controlled and context-free: it only reports picks through `onChange`.
 * Each column is a `listbox`; focus a column and use ArrowUp/ArrowDown,
 * Home/End to change its value.
 *
 * @internal
 */
export const TimePanel = ({
  value,
  referenceValue,
  onChange,
  format,
  hourCycle,
  minuteStep,
  secondStep,
  range = {},
  hourOptions,
  focusRequest = 0,
  onKeyDown,
  className,
  'data-testid': dataTestId = 'time-panel',
}: TimePanelProps) => {
  const idPrefix = useId();
  const columnRefs = useRef<Partial<Record<ColumnKey, HTMLDivElement | null>>>(
    {},
  );
  const hasScrolledRef = useRef(false);

  const base = value ?? referenceValue ?? range.min ?? MIDNIGHT;
  const meridiem = getMeridiem(base.hour);
  const segmentCount = getSegmentCount(format);
  const minStep = normalizeStep(minuteStep);
  const secStep = normalizeStep(secondStep);

  const hours =
    hourOptions ??
    (hourCycle === 12
      ? [12, ...range0To(12).slice(1)].map((hour12) => ({
          hour: from12Hour(hour12, meridiem),
          label: pad(hour12),
        }))
      : range0To(24).map((hour) => ({ hour, label: pad(hour) })));

  const columns: ColumnDef[] = [
    {
      key: 'hour',
      label: 'Hours',
      selected: value?.hour,
      reference: base.hour,
      options: hours.map(({ hour, label }) => ({
        value: hour,
        label,
        ariaLabel: `${label} hours`,
        disabled: !overlapsRange(hour * 3600, hour * 3600 + 3599, range),
      })),
    },
  ];

  if (segmentCount >= 2) {
    columns.push({
      key: 'minute',
      label: 'Minutes',
      // A value between steps highlights the step below it; the value itself
      // is never rewritten.
      selected: value && Math.floor(value.minute / minStep) * minStep,
      reference: Math.floor(base.minute / minStep) * minStep,
      options: range0To(60, minStep).map((minute) => {
        const from = base.hour * 3600 + minute * 60;
        return {
          value: minute,
          label: pad(minute),
          ariaLabel: `${pad(minute)} minutes`,
          disabled: !overlapsRange(from, from + 59, range),
        };
      }),
    });
  }

  if (segmentCount >= 3) {
    columns.push({
      key: 'second',
      label: 'Seconds',
      selected: value && Math.floor(value.second / secStep) * secStep,
      reference: Math.floor(base.second / secStep) * secStep,
      options: range0To(60, secStep).map((second) => {
        const at = base.hour * 3600 + base.minute * 60 + second;
        return {
          value: second,
          label: pad(second),
          ariaLabel: `${pad(second)} seconds`,
          disabled: !overlapsRange(at, at, range),
        };
      }),
    });
  }

  if (hourCycle === 12) {
    columns.push({
      key: 'meridiem',
      label: 'AM/PM',
      selected: value && getMeridiem(value.hour),
      reference: meridiem,
      options: (['AM', 'PM'] as const).map((option) => ({
        value: option,
        label: option,
        ariaLabel: option,
        disabled:
          option === 'AM'
            ? !overlapsRange(0, 43199, range)
            : !overlapsRange(43200, 86399, range),
      })),
    });
  }

  const select = (key: ColumnKey, optionValue: number | Meridiem) => {
    const next: TimeParts = { ...base };
    if (key === 'meridiem') {
      next.hour = from12Hour(to12Hour(base.hour), optionValue as Meridiem);
    } else {
      next[key] = optionValue as number;
    }
    const clamped = clampToRange(next, range);
    if (clamped) onChange(clamped);
  };

  const selectionKey = columns
    .map((column) => column.selected ?? `ref-${column.reference}`)
    .join('|');

  useEffect(() => {
    const smooth = hasScrolledRef.current;
    hasScrolledRef.current = true;
    // AM/PM has only two options and stays put, so both are always in view.
    (['hour', 'minute', 'second'] as const).forEach((key) =>
      scrollSelectedToTop(columnRefs.current[key] ?? null, smooth),
    );
  }, [selectionKey]);

  useEffect(() => {
    if (focusRequest > 0) columnRefs.current.hour?.focus();
  }, [focusRequest]);

  const handleColumnKeyDown =
    (column: ColumnDef) => (event: KeyboardEvent<HTMLDivElement>) => {
      const enabled = column.options.filter((option) => !option.disabled);
      const currentIndex = enabled.findIndex(
        (option) => option.value === column.selected,
      );
      let target: ColumnOption | undefined;

      switch (event.key) {
        case 'ArrowDown':
          target = enabled[Math.min(currentIndex + 1, enabled.length - 1)];
          break;
        case 'ArrowUp':
          target = enabled[Math.max(currentIndex - 1, 0)];
          break;
        case 'Home':
          target = enabled[0];
          break;
        case 'End':
          target = enabled[enabled.length - 1];
          break;
        default:
          onKeyDown?.(event);
          return;
      }

      event.preventDefault();
      if (target && target.value !== column.selected) {
        select(column.key, target.value);
      }
    };

  const optionId = (key: ColumnKey, optionValue: number | Meridiem) =>
    `${idPrefix}-${key}-${optionValue}`;

  return (
    <S.Panel className={className} data-testid={dataTestId}>
      {columns.map((column) => (
        <S.Column
          key={column.key}
          isStatic={column.key === 'meridiem'}
          ref={(element) => {
            columnRefs.current[column.key] = element;
          }}
          role="listbox"
          aria-label={column.label}
          tabIndex={0}
          aria-activedescendant={
            column.selected === undefined
              ? undefined
              : optionId(column.key, column.selected)
          }
          onKeyDown={handleColumnKeyDown(column)}>
          {column.options.map((option) => {
            const isSelected = option.value === column.selected;
            return (
              <S.Cell
                key={option.value}
                id={optionId(column.key, option.value)}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                aria-label={option.ariaLabel}
                data-reference={option.value === column.reference}
                isSelected={isSelected}
                isDisabled={option.disabled}
                isMeridiem={column.key === 'meridiem'}
                onClick={() => select(column.key, option.value)}>
                {option.label}
              </S.Cell>
            );
          })}
        </S.Column>
      ))}
    </S.Panel>
  );
};
