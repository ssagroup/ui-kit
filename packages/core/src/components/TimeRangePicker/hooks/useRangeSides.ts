import { useState } from 'react';
import type { TimeFormat, TimeParts } from '@components/TimePicker/types';
import { parseTime, toValueString } from '@components/TimePicker/utils';
import type {
  TimeRangeCompleteValue,
  TimeRangeSide,
  TimeRangeValue,
} from '../types';
import {
  isAfter,
  normalizeRange,
  toComplete,
  toEmittedKey,
  toKey,
} from '../utils';

interface UseRangeSidesOptions {
  isControlled: boolean;
  value: TimeRangeValue | undefined;
  defaultValue: TimeRangeValue | undefined;
  onChange?: (value: TimeRangeCompleteValue | undefined) => void;
  format: TimeFormat;
  allowOvernight: boolean;
}

interface RangeState {
  /** What the inputs show; may be half a range. */
  sides: TimeRangeValue;
  /** Key of what `onChange` last reported. */
  emitted: string;
  /** Key of the controlled value last adopted. */
  synced: string;
  /** `emitted` as it was when `synced` was adopted. */
  syncedEmitted: string;
}

const adopt = (sides: TimeRangeValue, incoming: TimeRangeValue): RangeState => {
  const emitted = toEmittedKey(incoming);
  return { sides, emitted, synced: toKey(incoming), syncedEmitted: emitted };
};

/**
 * The two sides of a TimeRangePicker. Each side is kept here even while the
 * range is half filled, since `onChange` only reports complete pairs and a
 * controlled `value` therefore cannot hold a lone start.
 *
 * In controlled mode the sides follow `value`, with two exceptions:
 * - an echo of what was just emitted (`onChange(undefined)` handed back as
 *   `undefined`) keeps the side the user still has filled;
 * - an emit the parent did not take (the prop stayed put) is rolled back, as
 *   any controlled input would.
 *
 * @internal
 */
export const useRangeSides = ({
  isControlled,
  value,
  defaultValue,
  onChange,
  format,
  allowOvernight,
}: UseRangeSidesOptions) => {
  const incoming = normalizeRange(value, format);
  const incomingKey = toKey(incoming);

  const [state, setState] = useState<RangeState>(() => {
    const initial = isControlled
      ? incoming
      : normalizeRange(defaultValue, format);
    return adopt(initial, isControlled ? incoming : initial);
  });

  if (isControlled) {
    if (incomingKey !== state.synced) {
      // EMPTY_RANGE keys to NO_RANGE, so this covers the undefined echo too.
      const isEcho = incomingKey === state.emitted;
      setState(adopt(isEcho ? state.sides : incoming, incoming));
    } else if (state.emitted !== state.syncedEmitted) {
      // We reported a change and the parent kept its old value.
      setState(adopt(incoming, incoming));
    }
  }

  const { sides } = state;
  const startParts = parseTime(sides[0]);
  const endParts = parseTime(sides[1]);

  const updateSide = (side: TimeRangeSide, parts: TimeParts | undefined) => {
    const next: TimeRangeValue = [...sides];
    next[side === 'start' ? 0 : 1] = parts && toValueString(parts, format);
    if (toKey(next) === toKey(sides)) return;

    // Same-day ranges: a start moved past the end leaves no valid end.
    if (!allowOvernight && side === 'start' && parts && endParts) {
      if (isAfter(parts, endParts)) next[1] = undefined;
    }

    const emitted = toEmittedKey(next);
    setState({ ...state, sides: next, emitted });
    if (emitted !== state.emitted) onChange?.(toComplete(next));
  };

  return { startParts, endParts, updateSide };
};
