import type { TimeParts } from '@components/TimePicker/types';

const MINUTES_PER_HOUR = 60;

/** `8:00`, `10:5` (ten hours five), `:35`. Minutes stop at 59; `2:70` is not carried. */
const CLOCK_PATTERN = /^(\d*):([0-5]?\d)$/;

/** `3.5`, `3,5` (a comma-decimal keyboard), `.5`, and half-typed `3.`. */
const DECIMAL_PATTERN = /^(?:\d+[.,]?\d*|[.,]\d+)$/;

const WHOLE_HOURS_PATTERN = /^\d+$/;

interface ParseOptions {
  allowDecimal: boolean;
  allowNegative: boolean;
}

/**
 * Typed text → whole minutes. `undefined` for blank text, `null` when the
 * text is not a duration. Without `allowDecimal`, a bare number still reads
 * as whole hours (`8` → 480).
 */
export const parseDuration = (
  text: string,
  { allowDecimal, allowNegative }: ParseOptions,
): number | null | undefined => {
  const trimmed = text.trim();
  if (!trimmed) return undefined;

  const isNegative = trimmed.startsWith('-');
  if (isNegative && !allowNegative) return null;
  const body = isNegative ? trimmed.slice(1).trim() : trimmed;

  let total: number | null = null;
  const clock = CLOCK_PATTERN.exec(body);
  if (clock) {
    const [, hours, minutes] = clock;
    total = Number(hours || 0) * MINUTES_PER_HOUR + Number(minutes);
  } else if (
    allowDecimal ? DECIMAL_PATTERN.test(body) : WHOLE_HOURS_PATTERN.test(body)
  ) {
    // `Number('3.')` is 3, so half-typed decimals already read as whole.
    const hours = Number(body.replace(',', '.'));
    total = Number.isFinite(hours)
      ? Math.round(hours * MINUTES_PER_HOUR)
      : null;
  }

  if (total === null) return null;
  // `-0:00` is zero, not negative zero.
  return isNegative && total !== 0 ? -total : total;
};

/** Whole minutes → `H:MM`, hours unpadded: `8:00`, `120:30`, `-1:15`. */
export const formatDuration = (minutes: number) => {
  const total = Math.round(Math.abs(minutes));
  const sign = minutes < 0 && total !== 0 ? '-' : '';
  const hours = Math.floor(total / MINUTES_PER_HOUR);
  const rest = String(total % MINUTES_PER_HOUR).padStart(2, '0');
  return `${sign}${hours}:${rest}`;
};

/** Whole minutes → the `TimeParts` a `TimePanel` reads (hours may pass 23). */
export const minutesToParts = (minutes: number): TimeParts => {
  // Rounded like `formatDuration`, so a fractional value (`hours * 60`)
  // selects the same minute it displays.
  const total = Math.round(minutes);
  return {
    hour: Math.floor(total / MINUTES_PER_HOUR),
    minute: total % MINUTES_PER_HOUR,
    second: 0,
  };
};

export const partsToMinutes = ({ hour, minute }: TimeParts) =>
  hour * MINUTES_PER_HOUR + minute;

/** Every whole hour that has a minute inside `[min, max]`, labelled unpadded. */
export const getHourOptions = (min: number, max: number) => {
  const first = Math.floor(min / MINUTES_PER_HOUR);
  const last = Math.floor(max / MINUTES_PER_HOUR);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => {
    const hour = first + index;
    return { hour, label: String(hour) };
  });
};
