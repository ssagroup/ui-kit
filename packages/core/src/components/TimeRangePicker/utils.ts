import type { TimeFormat, TimeParts } from '@components/TimePicker/types';
import {
  countDigits,
  parseTime,
  toSeconds,
  toValueString,
} from '@components/TimePicker/utils';
import type {
  TimeRangeCompleteValue,
  TimeRangeSide,
  TimeRangeValue,
} from './types';

export const EMPTY_RANGE: TimeRangeValue = [undefined, undefined];

/** Key of "nothing emitted": an empty or half-filled range. */
export const NO_RANGE = '|';

export const toKey = (value: TimeRangeValue) =>
  `${value[0] ?? ''}|${value[1] ?? ''}`;

export const toComplete = ([start, end]: TimeRangeValue):
  | TimeRangeCompleteValue
  | undefined => (start && end ? [start, end] : undefined);

/** What `onChange` last reported for this value: the pair, or nothing. */
export const toEmittedKey = (value: TimeRangeValue) => {
  const complete = toComplete(value);
  return complete ? toKey(complete) : NO_RANGE;
};

/**
 * Brings each side to the format's shape (`09:30:00` → `09:30` for `HM`);
 * anything unparseable becomes an empty side.
 */
export const normalizeRange = (
  value: TimeRangeValue | undefined,
  format: TimeFormat,
): TimeRangeValue => {
  const normalize = (side: string | undefined) => {
    const parts = parseTime(side);
    return parts && toValueString(parts, format);
  };
  return value ? [normalize(value[0]), normalize(value[1])] : EMPTY_RANGE;
};

export const isAfter = (a: TimeParts, b: TimeParts) =>
  toSeconds(a) > toSeconds(b);

/** Whether the caret sat after the last digit when the input changed. */
export const isTypedAtEnd = (input: HTMLInputElement) => {
  const { value, selectionStart } = input;
  return (
    countDigits(value.slice(0, selectionStart ?? value.length)) ===
    countDigits(value)
  );
};

/** Accessible name of one side: "<label> start", or "Start time" unlabelled. */
export const getSideLabel = (
  label: string | undefined,
  side: TimeRangeSide,
) => {
  if (label) return `${label} ${side}`;
  return side === 'start' ? 'Start time' : 'End time';
};

/** Attributes both side inputs share, whatever the state. */
export const SIDE_INPUT_STATIC_PROPS = {
  role: 'combobox',
  autoComplete: 'off',
  inputMode: 'numeric',
  'aria-haspopup': 'listbox',
} as const;
