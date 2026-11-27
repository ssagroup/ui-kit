import {
  ChangeEvent,
  FocusEvent,
  ForwardedRef,
  KeyboardEvent,
  forwardRef,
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
import { Popover, PopoverTrigger } from '@components/Popover';
import { TimePanel } from '@components/TimePicker/components/TimePanel';
import { TimePanelPopoverContent } from '@components/TimePicker/components/TimePanelPopoverContent';
import { useTimePanelDropdown } from '@components/TimePicker/hooks/useTimePanelDropdown';
import { FIELD_HEIGHTS } from '@components/TimePicker/styles';
import type { TimeParts } from '@components/TimePicker/types';
import { DurationFieldProps } from './types';
import {
  formatDuration,
  getHourOptions,
  minutesToParts,
  parseDuration,
  partsToMinutes,
} from './utils';

const DAY_MINUTES = 24 * 60;

type DurationValue = number | null | undefined;

const DurationFieldInner = (
  props: DurationFieldProps,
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
    value: valueProp,
    defaultValue,
    onChange,
    allowDecimal = true,
    allowNegative = false,
    showDropdown = false,
    min = 0,
    max = DAY_MINUTES,
    minuteStep,
    placeholder = 'h:mm',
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
  const parseOptions = { allowDecimal, allowNegative };

  const [value, setValue] = useControllableState<DurationValue>({
    controlled: 'value' in props,
    value: valueProp,
    defaultValue,
    onChange,
  });

  const toText = (next: DurationValue) =>
    typeof next === 'number' ? formatDuration(next) : '';

  // The text is the field's own state: it keeps what was typed, even when it
  // is not a duration, and only follows `value` when the value changes to
  // something the text does not already say (a form reset, a pick, …).
  // The field's own emits update `syncedValue` first, so only values set by
  // the app reach this check.
  const [text, setText] = useState(() => toText(value));
  const [syncedValue, setSyncedValue] = useState<DurationValue>(value);
  if (!Object.is(value, syncedValue)) {
    setSyncedValue(value);
    const textValue = parseDuration(text, parseOptions);
    if (value === null) {
      // Forms often reset an empty number field to `null`. Invalid text
      // already says `null` and stays; a valid duration is cleared.
      if (typeof textValue === 'number') setText('');
    } else if (textValue !== value) {
      setText(toText(value));
    }
  }

  const {
    isOpen,
    setOpen,
    focusRequest,
    handleInputKeyDown: handleDropdownKeyDown,
    handlePanelKeyDown,
  } = useTimePanelDropdown({
    disabled: disabled || !showDropdown,
    inputRef,
    onOpen,
    onClose,
  });

  // The dropdown has no negative cells; a negative bound starts it at 0.
  const panelMin = Math.max(0, min);
  const panelMax = Math.max(panelMin, max);
  const range = {
    min: minutesToParts(panelMin),
    max: minutesToParts(panelMax),
  };

  const emit = (next: DurationValue) => {
    setSyncedValue(next);
    if (next !== value) setValue(next);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.currentTarget.value;
    setText(raw);
    emit(parseDuration(raw, parseOptions));
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    // A duration is tidied to `H:MM` (`3.5` → `3:30`); anything else stays
    // as typed for the app to flag.
    if (typeof value === 'number') setText(formatDuration(value));
    onBlur?.(event);
    inputProps?.inputProps?.onBlur?.(event);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (showDropdown) handleDropdownKeyDown(event);
    inputProps?.inputProps?.onKeyDown?.(event);
  };

  const handlePanelChange = (parts: TimeParts) => {
    const next = partsToMinutes(parts);
    setText(formatDuration(next));
    emit(next);
  };

  const id = inputProps?.inputProps?.id ?? `formElement-${name}`;
  const height = FIELD_HEIGHTS[size];
  const { inputProps: inputElementProps, ...restInputProps } = inputProps ?? {};

  const iconElement = icon ?? (
    <Icon
      name="time-tracking"
      size={16}
      color={disabled ? theme.colors.grey : theme.colors.greyDarker}
    />
  );

  let endElement;
  if (showIcon && showDropdown) {
    endElement = (
      <Button
        variant="tertiary"
        aria-label={isOpen ? 'Close duration picker' : 'Open duration picker'}
        aria-expanded={isOpen}
        data-testid="durationfield-button"
        disabled={disabled}
        className={classNames?.icon}
        onClick={() => {
          setOpen(!isOpen);
          inputRef.current?.focus();
        }}
        css={{ padding: 0, '&:focus::before': { display: 'none' } }}
        endIcon={iconElement}
      />
    );
  } else if (showIcon) {
    endElement = (
      <span
        aria-hidden
        className={classNames?.icon}
        data-testid="durationfield-icon"
        css={{ display: 'flex' }}>
        {iconElement}
      </span>
    );
  }

  const comboboxProps = showDropdown
    ? {
        role: 'combobox',
        'aria-expanded': isOpen,
        'aria-haspopup': 'listbox' as const,
      }
    : {};

  const input = (
    <Input
      showStatusIcon={false}
      {...restInputProps}
      name={name}
      ref={mergedRef}
      disabled={disabled}
      status={status}
      helperText={helperText}
      showHelperText={Boolean(helperText)}
      placeholder={placeholder}
      className={classNames?.input}
      css={
        size === 'large'
          ? undefined
          : { height, paddingTop: 0, paddingBottom: 0 }
      }
      endElement={endElement}
      inputProps={{
        id,
        autoComplete: 'off',
        'aria-required': required || undefined,
        'data-testid': 'durationfield-input',
        ...comboboxProps,
        ...inputElementProps,
        value: text,
        onChange: (event) => {
          handleChange(event);
          inputElementProps?.onChange?.(event);
        },
        onBlur: handleBlur,
        onKeyDown: handleInputKeyDown,
        onClick: (event) => {
          if (showDropdown) setOpen(true);
          inputElementProps?.onClick?.(event);
        },
      }}
    />
  );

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
      {showDropdown ? (
        <Popover
          open={isOpen}
          onOpenChange={(next) => setOpen(next)}
          interactionsEnabled="click"
          placement="bottom-start">
          <PopoverTrigger asChild>{input}</PopoverTrigger>
          <TimePanelPopoverContent className={classNames?.dropdown}>
            <TimePanel
              value={
                typeof value === 'number' && value >= 0
                  ? minutesToParts(value)
                  : undefined
              }
              onChange={handlePanelChange}
              format="HM"
              hourCycle={24}
              hourOptions={getHourOptions(panelMin, panelMax)}
              minuteStep={minuteStep}
              range={range}
              focusRequest={focusRequest}
              onKeyDown={handlePanelKeyDown}
              data-testid="durationfield-panel"
            />
          </TimePanelPopoverContent>
        </Popover>
      ) : (
        input
      )}
    </>
  );
};

/**
 * DurationField - Text field for a length of time, in whole minutes.
 *
 * Type `H:MM` (`8:00`, `120:30`, `:45`, `10:5` = 10h 05m) or, by default,
 * decimal hours (`3.5`, `3,5`); a bare number is whole hours. On blur a
 * duration is tidied to `H:MM`. Unlike TimePicker it is not a time of day:
 * hours are not capped at 23 and are shown unpadded.
 *
 * Validation is left to the app. The field keeps whatever was typed and
 * emits `null` while it is not a duration, `undefined` when empty. `min` and
 * `max` only bound the opt-in dropdown (`showDropdown`), never typing.
 *
 * Works controlled (`value` + `onChange`) or uncontrolled (`defaultValue`).
 * It is not bound to react-hook-form; in a form, wire it through `Controller`.
 *
 * @category Form Controls
 * @subcategory Input
 *
 * @example
 * ```tsx
 * const [minutes, setMinutes] = useState<number | null>();
 * <DurationField name="hours" label="Hours" value={minutes} onChange={setMinutes} />
 * ```
 *
 * @example
 * ```tsx
 * // Up to a working day, with a dropdown in 15-minute steps
 * <DurationField name="logged" showDropdown max={8 * 60} minuteStep={15} />
 * ```
 *
 * @example
 * ```tsx
 * // In a react-hook-form form; the app owns the rules
 * <Controller
 *   name="minutes"
 *   control={control}
 *   rules={{
 *     validate: (v) =>
 *       v === null ? 'Use 2:30 or 2.5' : v === undefined || v <= 1440 || 'Max 24:00',
 *   }}
 *   render={({ field, fieldState }) => (
 *     <DurationField
 *       {...field}
 *       label="Hours"
 *       status={fieldState.error ? 'error' : 'basic'}
 *       helperText={fieldState.error?.message}
 *     />
 *   )}
 * />
 * ```
 *
 * @see {@link TimePicker} - For a time of day; the dropdown uses its columns
 *
 * @accessibility
 * - With `showDropdown`, the input is a `combobox`; ArrowDown opens the
 *   dropdown and moves focus into it, Escape or Enter closes it
 * - Each column is a `listbox` driven by ArrowUp/ArrowDown/Home/End
 * - Without the dropdown the end icon is decorative (`aria-hidden`)
 */
export const DurationField = forwardRef<HTMLInputElement, DurationFieldProps>(
  DurationFieldInner,
);
