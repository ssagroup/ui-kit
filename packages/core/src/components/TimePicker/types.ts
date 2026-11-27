import type { ReactNode } from 'react';
import type { InputProps } from '@components/Input/types';

/**
 * Which parts of the time the picker shows and edits.
 *
 * - **`H`** — hours only
 * - **`HM`** — hours and minutes
 * - **`HMS`** — hours, minutes and seconds
 */
export type TimeFormat = 'H' | 'HM' | 'HMS';

/**
 * Clock the picker displays: **`24`** (`00`–`23`) or **`12`** (`12`, `1`–`11`
 * plus an AM/PM column). Named after `Intl.DateTimeFormat`'s `hourCycle`.
 */
export type TimeHourCycle = 12 | 24;

/** Field height: large 44px, medium 40px, small 36px. */
export type TimePickerSize = 'large' | 'medium' | 'small';

/** A time of day as numbers on the 24-hour clock. */
export interface TimeParts {
  /** 0–23 */
  hour: number;
  /** 0–59 */
  minute: number;
  /** 0–59 */
  second: number;
}

/**
 * Props for the TimePicker component.
 *
 * A masked time input with a dropdown of scrollable hour / minute / second
 * columns (plus AM/PM on the 12-hour clock). Works controlled (`value` +
 * `onChange`) or uncontrolled (`defaultValue`); it is not tied to
 * react-hook-form, so wire it through `Controller` when it lives in a form.
 *
 * The value is always a 24-hour **`HH:mm`** string (**`HH:mm:ss`** with
 * `format="HMS"`, **`HH:00`** with `format="H"`), whatever `hourCycle` the
 * field displays.
 *
 * @example
 * ```tsx
 * const [time, setTime] = useState<string>();
 * <TimePicker name="start" label="Start" value={time} onChange={setTime} />
 * ```
 */
export interface TimePickerProps {
  /** Name of the field; also builds the input `id` unless `inputProps.id` is set. */
  name: string;

  /** Label above the field. */
  label?: string;

  /** Shows a required marker on the label and sets `aria-required`. */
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
   * Which parts of the time are shown and edited.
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
   * minute; a value between steps highlights the step below it.
   * @default 1
   */
  minuteStep?: number;

  /**
   * Gap between the seconds listed in the dropdown (`format="HMS"`).
   * @default 1
   */
  secondStep?: number;

  /** Controlled value, a 24-hour `HH:mm[:ss]` string. `undefined` = empty. */
  value?: string;

  /** Initial value when uncontrolled. */
  defaultValue?: string;

  /**
   * Fires with the new 24-hour time string, or `undefined` when the field is
   * cleared. Only complete, in-range times are emitted; a half-typed time
   * is dropped on blur.
   */
  onChange?: (value: string | undefined) => void;

  /** Earliest selectable time, `HH:mm[:ss]` (inclusive). */
  minTime?: string;

  /** Latest selectable time, `HH:mm[:ss]` (inclusive). */
  maxTime?: string;

  /**
   * Overrides the placeholder, which otherwise follows `format` and
   * `hourCycle` (`hh:mm`, `hh:mm:ss AM`, …).
   */
  placeholder?: string;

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

  /** Called when the input loses focus. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>;

  /** Props for the underlying `Input` (the field wrapper, not the `<input>`). */
  inputProps?: Partial<Omit<InputProps, 'name' | 'register'>>;

  /** Class names for the inner parts. */
  classNames?: {
    /** Label element. */
    label?: string;
    /** The `<input>` element. */
    input?: string;
    /** Icon button at the end of the field. */
    icon?: string;
    /** Dropdown surface. */
    dropdown?: string;
  };
}
