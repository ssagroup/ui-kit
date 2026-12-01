import type { ReactNode } from 'react';
import type {
  TimeFormat,
  TimeHourCycle,
  TimePickerSize,
} from '@components/TimePicker/types';

/**
 * Start and end of a time range as 24-hour `HH:mm[:ss]` strings.
 * `undefined` on either side means that side is empty.
 */
export type TimeRangeValue = [
  start: string | undefined,
  end: string | undefined,
];

/** A complete range: both sides filled. */
export type TimeRangeCompleteValue = [start: string, end: string];

/** Which side of the range is being edited. */
export type TimeRangeSide = 'start' | 'end';

/**
 * Props for the TimeRangePicker component.
 *
 * One field with a start and an end time input, sharing one dropdown of
 * hour / minute / second columns (plus AM/PM on the 12-hour clock) that opens
 * under the side being edited. Works controlled (`value` + `onChange`) or
 * uncontrolled (`defaultValue`); it is not tied to react-hook-form, so wire it
 * through `Controller` in a form.
 *
 * @example
 * ```tsx
 * const [shift, setShift] = useState<TimeRangeCompleteValue>();
 * <TimeRangePicker name="shift" label="Shift" value={shift} onChange={setShift} />
 * ```
 */
export interface TimeRangePickerProps {
  /** Name of the field; builds the input ids (`${name}-start`, `${name}-end`). */
  name: string;

  /** Label above the field. */
  label?: string;

  /** Shows a required marker on the label and sets `aria-required` on both inputs. */
  required?: boolean;

  /** Text under the field. Shown in the status colour for error/success. */
  helperText?: string;

  /**
   * Validation look of the field.
   * @default 'basic'
   */
  status?: 'basic' | 'error' | 'success';

  /** Disables typing and the dropdown. */
  disabled?: boolean;

  /**
   * Field height: large 44px, medium 40px, small 36px.
   * @default 'large'
   */
  size?: TimePickerSize;

  /**
   * Which parts of the time are shown and edited, on both sides.
   * @default 'HM'
   */
  format?: TimeFormat;

  /**
   * 24-hour or 12-hour clock. The 12-hour clock adds an AM/PM column; AM/PM
   * is picked in the dropdown and cannot be typed.
   * @default 24
   */
  hourCycle?: TimeHourCycle;

  /**
   * Gap between the minutes listed in the dropdown. Typing still accepts any
   * minute.
   * @default 1
   */
  minuteStep?: number;

  /**
   * Gap between the seconds listed in the dropdown (`format="HMS"`).
   * @default 1
   */
  secondStep?: number;

  /**
   * Controlled value, `[start, end]` as 24-hour strings. `undefined` (or
   * `undefined` on a side) = empty.
   */
  value?: TimeRangeValue;

  /** Initial value when uncontrolled. */
  defaultValue?: TimeRangeValue;

  /**
   * Fires with `[start, end]` once **both** sides hold a complete time, and
   * again whenever either side changes while both are filled. When a complete
   * range is broken (a side cleared) it fires once with `undefined`.
   */
  onChange?: (value: TimeRangeCompleteValue | undefined) => void;

  /**
   * Allows an end time earlier than the start, read as a range that crosses
   * midnight (`22:00` › `06:00`). With `false`, end times before the start
   * are disabled, and moving the start past the end clears the end.
   * @default true
   */
  allowOvernight?: boolean;

  /** Earliest selectable time on either side, `HH:mm[:ss]` (inclusive). */
  minTime?: string;

  /** Latest selectable time on either side, `HH:mm[:ss]` (inclusive). */
  maxTime?: string;

  /**
   * Overrides the placeholders, which otherwise follow `format` and
   * `hourCycle` (`hh:mm`, `hh:mm:ss AM`, …). A string sets both sides.
   */
  placeholder?: string | [start: string, end: string];

  /**
   * Icon at the end of the field; clicking it opens the dropdown.
   * @default <Icon name="clock" />
   */
  icon?: ReactNode;

  /**
   * Shows the end icon.
   * @default true
   */
  showIcon?: boolean;

  /** Called when the dropdown opens. */
  onOpen?: () => void;

  /** Called when the dropdown closes. */
  onClose?: () => void;

  /**
   * Called when focus leaves the field and its dropdown. Moving between the
   * start and end inputs, or into the dropdown, does not count.
   */
  onBlur?: React.FocusEventHandler<HTMLElement>;

  /** Class names for the inner parts. */
  classNames?: {
    /** Wrapper round label, field and helper text. */
    root?: string;
    /** Label element. */
    label?: string;
    /** The bordered field. */
    control?: string;
    /** Start `<input>`. */
    startInput?: string;
    /** End `<input>`. */
    endInput?: string;
    /** Chevron between the inputs. */
    separator?: string;
    /** Icon button at the end of the field. */
    icon?: string;
    /** Dropdown surface. */
    dropdown?: string;
  };
}
