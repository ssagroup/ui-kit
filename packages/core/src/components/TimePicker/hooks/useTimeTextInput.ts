import {
  ChangeEvent,
  RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { TimeFormat, TimeHourCycle, TimeParts } from '../types';
import {
  Meridiem,
  TimeRange,
  caretAfterDigits,
  countDigits,
  digitsToParts,
  digitsToText,
  formatDisplay,
  getMeridiem,
  isInRange,
  sanitizeDigits,
} from '../utils';

interface Draft {
  digits: string;
  meridiem: Meridiem;
}

interface UseTimeTextInputOptions {
  /** Committed time shown while nothing is being typed. */
  parts: TimeParts | undefined;
  /** Called with a complete, in-range time, or `undefined` when cleared. */
  onCommit: (parts: TimeParts | undefined) => void;
  format: TimeFormat;
  hourCycle: TimeHourCycle;
  range: TimeRange;
  inputRef: RefObject<HTMLInputElement | null>;
}

/**
 * The typing half of a time field (TimePicker, each side of
 * TimeRangePicker): digits are cleaned per segment, `:` and the AM/PM suffix
 * are added around them, and the caret is kept next to the digit it was on.
 * Only complete, in-range times are committed; anything else stays a draft
 * until `clearDraft` drops it (on blur).
 *
 * @internal
 */
export const useTimeTextInput = ({
  parts,
  onCommit,
  format,
  hourCycle,
  range,
  inputRef,
}: UseTimeTextInputOptions) => {
  const pendingCaretRef = useRef<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  // AM/PM cannot be typed, so clearing the field and typing again must keep
  // the half of the day the user last had.
  const lastMeridiemRef = useRef<Meridiem>('AM');
  if (parts) lastMeridiemRef.current = getMeridiem(parts.hour);
  const committedMeridiem = lastMeridiemRef.current;

  const text = draft
    ? digitsToText(draft.digits, hourCycle, draft.meridiem)
    : parts
      ? formatDisplay(parts, format, hourCycle)
      : '';

  const commit = (next: TimeParts | undefined) => {
    setDraft(null);
    onCommit(next);
  };

  useLayoutEffect(() => {
    const caret = pendingCaretRef.current;
    const input = inputRef.current;
    if (caret === null || !input || document.activeElement !== input) return;
    pendingCaretRef.current = null;
    input.setSelectionRange(caret, caret);
  });

  /** Returns the time it committed, so callers can react to completion. */
  const handleChange = (
    event: ChangeEvent<HTMLInputElement>,
  ): TimeParts | undefined => {
    const raw = event.currentTarget.value;
    const caret = event.currentTarget.selectionStart ?? raw.length;
    const previousDigits = text.replace(/\D/g, '');
    let rawDigits = raw.replace(/\D/g, '');
    let digitsBeforeCaret = countDigits(raw.slice(0, caret));

    // Backspace over a ':' (or the AM/PM suffix) removes no digit; treat it
    // as deleting the digit in front of the caret, as a mask would.
    if (
      raw.length < text.length &&
      rawDigits === previousDigits &&
      digitsBeforeCaret > 0
    ) {
      rawDigits =
        rawDigits.slice(0, digitsBeforeCaret - 1) +
        rawDigits.slice(digitsBeforeCaret);
      digitsBeforeCaret -= 1;
    }

    const digits = sanitizeDigits(rawDigits, format, hourCycle);
    const meridiem = draft?.meridiem ?? committedMeridiem;
    // Auto-inserted leading zeros push the caret right with them.
    const caretDigits = Math.min(
      digitsBeforeCaret + Math.max(0, digits.length - rawDigits.length),
      digits.length,
    );
    pendingCaretRef.current = caretAfterDigits(
      digitsToText(digits, hourCycle, meridiem),
      caretDigits,
    );

    if (!digits) {
      commit(undefined);
      return undefined;
    }

    const complete = digitsToParts(digits, format, hourCycle, meridiem);
    if (complete && isInRange(complete, range)) {
      commit(complete);
      return complete;
    }
    setDraft({ digits, meridiem });
    return undefined;
  };

  /** Commits a pick from the panel. */
  const commitPick = (next: TimeParts) => {
    pendingCaretRef.current = null;
    commit(next);
  };

  /** Drops a half-typed or out-of-range time (on blur). */
  const clearDraft = () => setDraft(null);

  return { text, handleChange, commitPick, clearDraft };
};
