import type { ReactNode } from 'react';
import type { InputProps } from '@components/Input/types';

/** Field height: large 44px, medium 40px, small 36px. */
export type DurationFieldSize = 'large' | 'medium' | 'small';

/**
 * Props for the DurationField component.
 *
 * A text field for a length of time, typed as `H:MM` (`8:00`, `120:30`,
 * `:45`) or, with `allowDecimal`, as decimal hours (`3.5`, `3,5`). The value
 * is whole **minutes**, so it is not capped at 24 hours. An opt-in dropdown
 * lists hours and minutes for short durations.
 *
 * Validation is left to the app: the field keeps whatever was typed and
 * emits `null` while that text is not a duration.
 *
 * @example
 * ```tsx
 * const [minutes, setMinutes] = useState<number | null>();
 * <DurationField name="hours" label="Hours" value={minutes} onChange={setMinutes} />
 * ```
 */
export interface DurationFieldProps {
  /** Name of the field; also builds the input `id` unless `inputProps.id` is set. */
  name: string;

  /** Label above the field. */
  label?: string;

  /** Shows a required marker on the label and sets `aria-required`. */
  required?: boolean;

  /** Text under the field. Shown in the status colour for error/success. */
  helperText?: string;

  /**
   * Validation look of the field. The field never sets it itself.
   * @default 'basic'
   */
  status?: 'basic' | 'error' | 'success';

  /** Disables typing and the dropdown. */
  disabled?: boolean;

  /**
   * Field height: large 44px, medium 40px, small 36px.
   * @default 'large'
   */
  size?: DurationFieldSize;

  /**
   * Controlled value in whole minutes. `undefined` = empty field, `null` =
   * the text is not a duration (the field keeps showing it). Setting `null`
   * from outside, as a form reset does, clears a valid entry.
   */
  value?: number | null;

  /** Initial value when uncontrolled, in whole minutes. */
  defaultValue?: number | null;

  /**
   * Fires as the text changes: whole minutes for a duration, `undefined`
   * when the field is cleared, `null` while the text is not a duration.
   * Values outside `min`/`max` are still emitted; checking them is up to
   * the app.
   */
  onChange?: (value: number | null | undefined) => void;

  /**
   * Accepts decimal hours: `3.5` and `3,5` are 3h 30m, rounded to the
   * nearest minute.
   * @default true
   */
  allowDecimal?: boolean;

  /**
   * Accepts a leading `-` (e.g. an overdrawn balance). Without it, a
   * negative entry emits `null`.
   * @default false
   */
  allowNegative?: boolean;

  /**
   * Shows a dropdown of hour and minute columns. Best for short durations:
   * it lists every hour from `min` to `max`.
   * @default false
   */
  showDropdown?: boolean;

  /**
   * Smallest duration offered in the dropdown, in minutes. Typing is not
   * limited by it.
   * @default 0
   */
  min?: number;

  /**
   * Largest duration offered in the dropdown, in minutes. Typing is not
   * limited by it.
   * @default 1440 (24 hours)
   */
  max?: number;

  /**
   * Gap between the minutes listed in the dropdown. Typing still accepts any
   * minute; a value between steps highlights the step below it.
   * @default 1
   */
  minuteStep?: number;

  /**
   * Text shown while the field is empty.
   * @default 'h:mm'
   */
  placeholder?: string;

  /**
   * Icon at the end of the field. With `showDropdown`, clicking it opens the
   * dropdown; otherwise it is decorative.
   * @default <Icon name="time-tracking" />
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
    /** Icon at the end of the field. */
    icon?: string;
    /** Dropdown surface. */
    dropdown?: string;
  };
}
