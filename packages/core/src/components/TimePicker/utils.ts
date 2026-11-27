import type { TimeFormat, TimeHourCycle, TimeParts } from './types';

export type Meridiem = 'AM' | 'PM';

export const pad = (value: number) => String(value).padStart(2, '0');

/** How many two-digit segments a format has. */
export const getSegmentCount = (format: TimeFormat) => format.length;

/** Falls back to 1 for anything that would not build a usable column. */
export const normalizeStep = (step: number | undefined) =>
  step !== undefined && Number.isFinite(step) && step >= 1 && step <= 60
    ? Math.floor(step)
    : 1;

const TIME_PATTERN = /^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?$/;

/**
 * Parses `H`, `HH`, `HH:mm` or `HH:mm:ss` (24-hour). Anything else, including
 * out-of-range parts, gives `undefined`.
 */
export const parseTime = (value: string | undefined): TimeParts | undefined => {
  const match = value?.trim().match(TIME_PATTERN);
  if (!match) return undefined;

  const [hour, minute = 0, second = 0] = match
    .slice(1)
    .map((part) => (part === undefined ? undefined : Number(part)));

  if (hour === undefined || hour > 23 || minute > 59 || second > 59) {
    return undefined;
  }

  return { hour, minute, second };
};

/** The emitted value: always 24-hour, always as long as the format. */
export const toValueString = (
  { hour, minute, second }: TimeParts,
  format: TimeFormat,
) => {
  switch (format) {
    case 'H':
      return `${pad(hour)}:00`;
    case 'HMS':
      return `${pad(hour)}:${pad(minute)}:${pad(second)}`;
    default:
      return `${pad(hour)}:${pad(minute)}`;
  }
};

export const toSeconds = ({ hour, minute, second }: TimeParts) =>
  hour * 3600 + minute * 60 + second;

export const fromSeconds = (total: number): TimeParts => ({
  hour: Math.floor(total / 3600),
  minute: Math.floor((total % 3600) / 60),
  second: total % 60,
});

export const getMeridiem = (hour: number): Meridiem =>
  hour < 12 ? 'AM' : 'PM';

/** 0 → 12, 13 → 1, … */
export const to12Hour = (hour: number) => hour % 12 || 12;

/** 12 AM → 0, 12 PM → 12, 1 PM → 13, … */
export const from12Hour = (hour12: number, meridiem: Meridiem) =>
  (hour12 % 12) + (meridiem === 'PM' ? 12 : 0);

export const getPlaceholder = (
  format: TimeFormat,
  hourCycle: TimeHourCycle,
) => {
  const time = ['hh', 'mm', 'ss'].slice(0, getSegmentCount(format)).join(':');
  return hourCycle === 12 ? `${time} AM` : time;
};

/** What the field shows for a committed time. */
export const formatDisplay = (
  parts: TimeParts,
  format: TimeFormat,
  hourCycle: TimeHourCycle,
) => {
  const hour = hourCycle === 12 ? to12Hour(parts.hour) : parts.hour;
  const time = [hour, parts.minute, parts.second]
    .slice(0, getSegmentCount(format))
    .map(pad)
    .join(':');
  return hourCycle === 12 ? `${time} ${getMeridiem(parts.hour)}` : time;
};

/**
 * Cleans the typed digits so every segment stays a possible time.
 *
 * A first digit that can only be a single-digit value gets a leading zero
 * (typing `9` gives `09`); a second digit that would overflow the segment is
 * dropped. Running it on its own output changes nothing, so the whole digit
 * string can be re-cleaned after every keystroke.
 */
export const sanitizeDigits = (
  rawDigits: string,
  format: TimeFormat,
  hourCycle: TimeHourCycle,
) => {
  const maxLength = getSegmentCount(format) * 2;
  let result = '';

  for (const char of rawDigits) {
    if (result.length >= maxLength) break;
    if (char < '0' || char > '9') continue;

    const digit = Number(char);
    const isHour = result.length < 2;
    const isFirst = result.length % 2 === 0;

    if (isFirst) {
      const maxFirst = isHour ? (hourCycle === 12 ? 1 : 2) : 5;
      if (digit > maxFirst) {
        // Room for both digits is guaranteed: maxLength is even.
        result += `0${char}`;
      } else {
        result += char;
      }
      continue;
    }

    const first = Number(result[result.length - 1]);
    if (isHour) {
      const value = first * 10 + digit;
      const valid = hourCycle === 12 ? value >= 1 && value <= 12 : value <= 23;
      if (!valid) continue;
    }
    result += char;
  }

  return result;
};

/** `1030` → `10:30` (+ ` AM` on the 12-hour clock once anything is typed). */
export const digitsToText = (
  digits: string,
  hourCycle: TimeHourCycle,
  meridiem: Meridiem,
) => {
  if (!digits) return '';
  const time = digits.match(/.{1,2}/g)?.join(':') ?? '';
  return hourCycle === 12 ? `${time} ${meridiem}` : time;
};

/** The complete time the digits spell out, or `undefined` while incomplete. */
export const digitsToParts = (
  digits: string,
  format: TimeFormat,
  hourCycle: TimeHourCycle,
  meridiem: Meridiem,
): TimeParts | undefined => {
  if (digits.length !== getSegmentCount(format) * 2) return undefined;

  const [hour = 0, minute = 0, second = 0] = (digits.match(/.{2}/g) ?? []).map(
    Number,
  );

  return {
    hour: hourCycle === 12 ? from12Hour(hour, meridiem) : hour,
    minute,
    second,
  };
};

/** Caret index just after the `count`-th digit of `text`. */
export const caretAfterDigits = (text: string, count: number) => {
  if (count <= 0) return 0;
  let seen = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (/\d/.test(text[index])) {
      seen += 1;
      if (seen === count) return index + 1;
    }
  }
  return text.replace(/\s?[AP]M$/, '').length;
};

export const countDigits = (text: string) => text.replace(/\D/g, '').length;

export interface TimeRange {
  min?: TimeParts;
  max?: TimeParts;
}

/** Whether any second in `[from, to]` (seconds of day) falls inside the range. */
export const overlapsRange = (
  from: number,
  to: number,
  { min, max }: TimeRange,
) =>
  (min === undefined || to >= toSeconds(min)) &&
  (max === undefined || from <= toSeconds(max));

export const isInRange = (parts: TimeParts, range: TimeRange) => {
  const seconds = toSeconds(parts);
  return overlapsRange(seconds, seconds, range);
};

/**
 * Clamps a pick to the range, or gives `undefined` when the range is empty
 * (`min` after `max`), so the caller can ignore the pick.
 */
export const clampToRange = (
  parts: TimeParts,
  { min, max }: TimeRange,
): TimeParts | undefined => {
  if (min && max && toSeconds(min) > toSeconds(max)) return undefined;
  const seconds = toSeconds(parts);
  if (min && seconds < toSeconds(min)) return min;
  if (max && seconds > toSeconds(max)) return max;
  return parts;
};

const FORMAT_PRECISION: Record<TimeFormat, number> = {
  H: 3600,
  HM: 60,
  HMS: 1,
};

/**
 * Moves the bounds onto the format's grid: `min` rounds up, `max` rounds
 * down. The emitted value is cut to the format (`H` drops minutes), so a
 * bound between grid steps would otherwise let a below-min time through:
 * `minTime="09:15"` with `format="H"` becomes 10:00.
 */
export const alignRangeToFormat = (
  { min, max }: TimeRange,
  format: TimeFormat,
): TimeRange => {
  const unit = FORMAT_PRECISION[format];
  return {
    min: min && fromSeconds(Math.ceil(toSeconds(min) / unit) * unit),
    max: max && fromSeconds(Math.floor(toSeconds(max) / unit) * unit),
  };
};
