import {
  ChangeEvent,
  FocusEvent,
  ForwardedRef,
  KeyboardEvent,
  forwardRef,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useTheme } from '@emotion/react';
import { useMergeRefs } from '@floating-ui/react';
import { useControllableState } from '@ssa-ui-kit/hooks';
import Button from '@components/Button';
import Icon from '@components/Icon';
import Input from '@components/Input';
import Label from '@components/Label';
import { Popover, PopoverContent, PopoverTrigger } from '@components/Popover';
import { TimePanel } from './components/TimePanel';
import { FIELD_HEIGHTS } from './styles';
import { TimeParts, TimePickerProps } from './types';
import {
  Meridiem,
  alignRangeToFormat,
  caretAfterDigits,
  countDigits,
  digitsToParts,
  digitsToText,
  formatDisplay,
  getMeridiem,
  getPlaceholder,
  isInRange,
  parseTime,
  sanitizeDigits,
  toValueString,
} from './utils';

interface Draft {
  digits: string;
  meridiem: Meridiem;
}

const TimePickerInner = (
  props: TimePickerProps,
  ref: ForwardedRef<HTMLInputElement>,
) => {
  const {
    name,
    label,
    required = false,
    helperText,
    status = 'basic',
    disabled = false,
    size = 'large',
    format = 'HM',
    hourCycle = 24,
    minuteStep,
    secondStep,
    value: valueProp,
    defaultValue,
    onChange,
    minTime,
    maxTime,
    placeholder,
    icon,
    showIcon = true,
    onOpen,
    onClose,
    onBlur,
    inputProps,
    classNames,
  } = props;

  const theme = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergeRefs([inputRef, ref]);
  const pendingCaretRef = useRef<number | null>(null);

  const [value, setValue] = useControllableState<string | undefined>({
    controlled: 'value' in props,
    value: valueProp,
    defaultValue,
    onChange,
  });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isOpen, setIsOpenState] = useState(false);
  // Bumped on every keyboard request to focus the columns, so a second
  // ArrowDown while open still moves focus; 0 = opened by mouse.
  const [focusRequest, setFocusRequest] = useState(0);
  // Escape reaches both the input's handler and the popover's dismiss in one
  // event; the ref sees the first close, so onClose fires once.
  const isOpenRef = useRef(false);
  // AM/PM cannot be typed, so clearing the field and typing again must keep
  // the half of the day the user last had.
  const lastMeridiemRef = useRef<Meridiem>('AM');

  const parts = parseTime(value);
  const range = alignRangeToFormat(
    { min: parseTime(minTime), max: parseTime(maxTime) },
    format,
  );
  if (parts) lastMeridiemRef.current = getMeridiem(parts.hour);
  const committedMeridiem = lastMeridiemRef.current;

  let text = '';
  if (draft) {
    text = digitsToText(draft.digits, hourCycle, draft.meridiem);
  } else if (parts) {
    text = formatDisplay(parts, format, hourCycle);
  }

  const setOpen = (next: boolean, withPanelFocus = false) => {
    if (next === isOpenRef.current || (next && disabled)) return;
    isOpenRef.current = next;
    setFocusRequest((current) => (next && withPanelFocus ? current + 1 : 0));
    setIsOpenState(next);
    if (next) {
      onOpen?.();
    } else {
      onClose?.();
    }
  };

  const commit = (next: TimeParts | undefined) => {
    setDraft(null);
    const nextValue = next && toValueString(next, format);
    if (nextValue !== value) setValue(nextValue);
  };

  useLayoutEffect(() => {
    const caret = pendingCaretRef.current;
    const input = inputRef.current;
    if (caret === null || !input || document.activeElement !== input) return;
    pendingCaretRef.current = null;
    input.setSelectionRange(caret, caret);
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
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
      return;
    }

    const complete = digitsToParts(digits, format, hourCycle, meridiem);
    if (complete && isInRange(complete, range)) {
      commit(complete);
    } else {
      setDraft({ digits, meridiem });
    }
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    // A half-typed or out-of-range time is dropped, not emitted.
    setDraft(null);
    onBlur?.(event);
    inputProps?.inputProps?.onBlur?.(event);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (isOpen) {
        setFocusRequest((current) => current + 1);
      } else {
        setOpen(true, true);
      }
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'Enter' && isOpen) {
      setOpen(false);
    }
    inputProps?.inputProps?.onKeyDown?.(event);
  };

  const closeAndRefocus = () => {
    setOpen(false);
    inputRef.current?.focus();
  };

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' || event.key === 'Enter') {
      event.preventDefault();
      closeAndRefocus();
      return;
    }
    if (event.key === 'Tab') {
      // The panel is portalled to the end of <body>, so tabbing out of it
      // would skip the rest of the page; return to the field instead.
      const columns = Array.from(
        event.currentTarget
          .closest('[data-time-panel]')
          ?.querySelectorAll<HTMLElement>('[role=listbox]') ?? [],
      );
      const index = columns.indexOf(event.currentTarget);
      const leaving = event.shiftKey
        ? index <= 0
        : index === columns.length - 1;
      if (leaving) {
        event.preventDefault();
        closeAndRefocus();
      }
    }
  };

  const handlePanelChange = (next: TimeParts) => {
    pendingCaretRef.current = null;
    commit(next);
  };

  const id = inputProps?.inputProps?.id ?? `formElement-${name}`;
  const height = FIELD_HEIGHTS[size];
  const { inputProps: inputElementProps, ...restInputProps } = inputProps ?? {};

  const iconButton = showIcon ? (
    <Button
      variant="tertiary"
      aria-label={isOpen ? 'Close time picker' : 'Open time picker'}
      aria-expanded={isOpen}
      data-testid="timepicker-button"
      disabled={disabled}
      className={classNames?.icon}
      onClick={() => {
        setOpen(!isOpen);
        inputRef.current?.focus();
      }}
      css={{ padding: 0, '&:focus::before': { display: 'none' } }}
      endIcon={
        icon ?? (
          <Icon
            name="clock"
            size={16}
            color={disabled ? theme.colors.grey : theme.colors.greyDarker}
          />
        )
      }
    />
  ) : undefined;

  return (
    <>
      {label && (
        <Label
          htmlFor={id}
          disabled={disabled}
          required={required}
          className={classNames?.label}>
          {label}
        </Label>
      )}
      <Popover
        open={isOpen}
        onOpenChange={(next) => setOpen(next)}
        interactionsEnabled="click"
        placement="bottom-start">
        <PopoverTrigger asChild>
          <Input
            showStatusIcon={false}
            {...restInputProps}
            name={name}
            ref={mergedRef}
            disabled={disabled}
            status={status}
            helperText={helperText}
            showHelperText={Boolean(helperText)}
            placeholder={placeholder ?? getPlaceholder(format, hourCycle)}
            className={classNames?.input}
            css={
              size === 'large'
                ? undefined
                : { height, paddingTop: 0, paddingBottom: 0 }
            }
            endElement={iconButton}
            inputProps={{
              id,
              autoComplete: 'off',
              inputMode: 'numeric',
              role: 'combobox',
              'aria-expanded': isOpen,
              'aria-haspopup': 'listbox',
              'aria-required': required || undefined,
              'data-testid': 'timepicker-input',
              ...inputElementProps,
              value: text,
              onChange: (event) => {
                handleChange(event);
                inputElementProps?.onChange?.(event);
              },
              onBlur: handleBlur,
              onKeyDown: handleInputKeyDown,
              onClick: (event) => {
                setOpen(true);
                inputElementProps?.onClick?.(event);
              },
            }}
          />
        </PopoverTrigger>
        <PopoverContent
          // Focus stays in the input so typing keeps working; ArrowDown
          // moves it into the columns.
          isFocusManagerDisabled
          className={classNames?.dropdown}
          css={{
            background: theme.colors.white,
            boxShadow: `-4px 4px 14px 0px ${theme.colors.greyDarker14}`,
            borderRadius: 16,
            zIndex: 100,
          }}>
          <div data-time-panel="">
            <TimePanel
              value={parts}
              onChange={handlePanelChange}
              format={format}
              hourCycle={hourCycle}
              minuteStep={minuteStep}
              secondStep={secondStep}
              range={range}
              focusRequest={focusRequest}
              onKeyDown={handlePanelKeyDown}
              data-testid="timepicker-panel"
            />
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
};

/**
 * TimePicker - Masked time input with a dropdown of scrollable time columns.
 *
 * Type the digits (`1030` → `10:30`) or pick from the hour / minute / second
 * columns; the 12-hour clock adds an AM/PM column, and AM/PM is picked there
 * rather than typed. The placeholder follows `format` and `hourCycle`
 * (`hh:mm`, `hh:mm:ss AM`, …).
 *
 * The value is a 24-hour `HH:mm[:ss]` string in every mode, so it needs no
 * time zone and goes straight to an API. Works controlled (`value` +
 * `onChange`) or uncontrolled (`defaultValue`). It is not bound to
 * react-hook-form; in a form, wire it through `Controller`.
 *
 * @category Form Controls
 * @subcategory Input
 *
 * @example
 * ```tsx
 * const [time, setTime] = useState<string | undefined>('09:30');
 * <TimePicker name="start" label="Start" value={time} onChange={setTime} />
 * ```
 *
 * @example
 * ```tsx
 * // 12-hour clock with seconds, limited to working hours in 15-minute steps
 * <TimePicker
 *   name="meeting"
 *   format="HMS"
 *   hourCycle={12}
 *   minuteStep={15}
 *   minTime="09:00"
 *   maxTime="18:00"
 * />
 * ```
 *
 * @example
 * ```tsx
 * // In a react-hook-form form
 * <Controller
 *   name="startTime"
 *   control={control}
 *   render={({ field, fieldState }) => (
 *     <TimePicker
 *       {...field}
 *       label="Start time"
 *       status={fieldState.error ? 'error' : 'basic'}
 *       helperText={fieldState.error?.message}
 *     />
 *   )}
 * />
 * ```
 *
 * @see {@link DatePicker} - Its `showTimePicker` uses the same time columns
 *
 * @accessibility
 * - The input is a `combobox` with `aria-expanded`; ArrowDown opens the
 *   dropdown and moves focus into it
 * - Each column is a `listbox`: ArrowUp/ArrowDown/Home/End change it, Tab moves
 *   to the next column, Escape or Enter closes and returns to the input
 * - The icon button is labelled "Open time picker" / "Close time picker"
 */
export const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>(
  TimePickerInner,
);
