import {
  FocusEvent,
  ForwardedRef,
  KeyboardEvent,
  forwardRef,
  useRef,
} from 'react';
import { useTheme } from '@emotion/react';
import { useMergeRefs } from '@floating-ui/react';
import { useControllableState } from '@ssa-ui-kit/hooks';
import Button from '@components/Button';
import Icon from '@components/Icon';
import Input from '@components/Input';
import Label from '@components/Label';
import { Popover, PopoverTrigger } from '@components/Popover';
import { TimePanel } from './components/TimePanel';
import { TimePanelPopoverContent } from './components/TimePanelPopoverContent';
import { useTimePanelDropdown } from './hooks/useTimePanelDropdown';
import { useTimeTextInput } from './hooks/useTimeTextInput';
import { FIELD_HEIGHTS } from './styles';
import { TimePickerProps } from './types';
import {
  alignRangeToFormat,
  getPlaceholder,
  parseTime,
  toValueString,
} from './utils';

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

  const [value, setValue] = useControllableState<string | undefined>({
    controlled: 'value' in props,
    value: valueProp,
    defaultValue,
    onChange,
  });
  const {
    isOpen,
    setOpen,
    focusRequest,
    handleInputKeyDown: handleDropdownKeyDown,
    handlePanelKeyDown,
  } = useTimePanelDropdown({ disabled, inputRef, onOpen, onClose });

  const parts = parseTime(value);
  const range = alignRangeToFormat(
    { min: parseTime(minTime), max: parseTime(maxTime) },
    format,
  );

  const { text, handleChange, commitPick, clearDraft } = useTimeTextInput({
    parts,
    onCommit: (next) => {
      const nextValue = next && toValueString(next, format);
      if (nextValue !== value) setValue(nextValue);
    },
    format,
    hourCycle,
    range,
    inputRef,
  });

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    // A half-typed or out-of-range time is dropped, not emitted.
    clearDraft();
    onBlur?.(event);
    inputProps?.inputProps?.onBlur?.(event);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    handleDropdownKeyDown(event);
    inputProps?.inputProps?.onKeyDown?.(event);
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
        <TimePanelPopoverContent className={classNames?.dropdown}>
          <TimePanel
            value={parts}
            onChange={commitPick}
            format={format}
            hourCycle={hourCycle}
            minuteStep={minuteStep}
            secondStep={secondStep}
            range={range}
            focusRequest={focusRequest}
            onKeyDown={handlePanelKeyDown}
            data-testid="timepicker-panel"
          />
        </TimePanelPopoverContent>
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
