import {
  ChangeEvent,
  FocusEvent,
  ForwardedRef,
  KeyboardEvent,
  MouseEvent,
  forwardRef,
  useRef,
  useState,
} from 'react';
import { useTheme } from '@emotion/react';
import { useMergeRefs } from '@floating-ui/react';
import Button from '@components/Button';
import FormHelperText from '@components/FormHelperText';
import Icon from '@components/Icon';
import Label from '@components/Label';
import { Popover, PopoverTrigger } from '@components/Popover';
import { TimePanel } from '@components/TimePicker/components/TimePanel';
import { TimePanelPopoverContent } from '@components/TimePicker/components/TimePanelPopoverContent';
import { useTimePanelDropdown } from '@components/TimePicker/hooks/useTimePanelDropdown';
import { useTimeTextInput } from '@components/TimePicker/hooks/useTimeTextInput';
import { FIELD_HEIGHTS } from '@components/TimePicker/styles';
import {
  alignRangeToFormat,
  getPlaceholder,
  parseTime,
} from '@components/TimePicker/utils';
import { useRangeSides } from './hooks/useRangeSides';
import * as S from './styles';
import type { TimeRangePickerProps, TimeRangeSide } from './types';
import {
  SIDE_INPUT_STATIC_PROPS,
  getSideLabel,
  isAfter,
  isTypedAtEnd,
} from './utils';

const TimeRangePickerInner = (
  props: TimeRangePickerProps,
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
    allowOvernight = true,
    minTime,
    maxTime,
    placeholder,
    icon,
    showIcon = true,
    onOpen,
    onClose,
    onBlur,
    classNames,
  } = props;

  const theme = useTheme();

  const controlRef = useRef<HTMLDivElement>(null);
  const startInputRef = useRef<HTMLInputElement>(null);
  const mergedStartRef = useMergeRefs([startInputRef, ref]);
  const endInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The input Escape / Tab-out return to: whichever side was edited last.
  const activeInputRef = useRef<HTMLInputElement | null>(null);

  const [activeSide, setActiveSide] = useState<TimeRangeSide>('start');
  // Shifts the dropdown under the end input (Figma); measured on focus.
  const [endOffset, setEndOffset] = useState(0);

  const { startParts, endParts, updateSide } = useRangeSides({
    isControlled: 'value' in props,
    value: valueProp,
    defaultValue,
    onChange,
    format,
    allowOvernight,
  });

  const {
    isOpen,
    setOpen,
    focusRequest,
    handleInputKeyDown: handleDropdownKeyDown,
    handlePanelKeyDown: handleDropdownPanelKeyDown,
  } = useTimePanelDropdown({
    disabled,
    inputRef: activeInputRef,
    onOpen,
    onClose: () => {
      // An outside press unmounts the panel before focus moves, and a removed
      // element fires no blur. Handing focus back to the input first lets the
      // real blur (to whatever was pressed) reach onBlur.
      if (panelRef.current?.contains(document.activeElement)) {
        activeInputRef.current?.focus();
      }
      onClose?.();
    },
  });

  const startRange = alignRangeToFormat(
    { min: parseTime(minTime), max: parseTime(maxTime) },
    format,
  );
  const minEnd = parseTime(minTime);
  const endRange = alignRangeToFormat(
    {
      min:
        !allowOvernight &&
        startParts &&
        (!minEnd || isAfter(startParts, minEnd))
          ? startParts
          : minEnd,
      max: parseTime(maxTime),
    },
    format,
  );

  const start = useTimeTextInput({
    parts: startParts,
    onCommit: (parts) => updateSide('start', parts),
    format,
    hourCycle,
    range: startRange,
    inputRef: startInputRef,
  });
  const end = useTimeTextInput({
    parts: endParts,
    onCommit: (parts) => updateSide('end', parts),
    format,
    hourCycle,
    range: endRange,
    inputRef: endInputRef,
  });

  const focusEnd = () => endInputRef.current?.focus();

  const handleFocus = (side: TimeRangeSide) => {
    setActiveSide(side);
    activeInputRef.current =
      side === 'start' ? startInputRef.current : endInputRef.current;
    const control = controlRef.current?.getBoundingClientRect();
    const endInput = endInputRef.current?.getBoundingClientRect();
    setEndOffset(
      side === 'end' && control && endInput ? endInput.left - control.left : 0,
    );
  };

  const handleKeyDown =
    (side: TimeRangeSide) => (event: KeyboardEvent<HTMLInputElement>) => {
      if (side === 'start' && event.key === 'Enter') {
        event.preventDefault();
        focusEnd();
        return;
      }
      handleDropdownKeyDown(event);
    };

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (activeSide === 'start' && event.key === 'Enter') {
      event.preventDefault();
      focusEnd();
      return;
    }
    handleDropdownPanelKeyDown(event);
  };

  // onBlur means "left the field": moving between the inputs, or into the
  // dropdown, is not a blur, or a form would validate a half-filled range.
  const handleFieldBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    const staysInside =
      next instanceof Node &&
      (controlRef.current?.contains(next) || panelRef.current?.contains(next));
    if (!staysInside) onBlur?.(event);
  };

  const [startPlaceholder, endPlaceholder] = Array.isArray(placeholder)
    ? placeholder
    : [placeholder, placeholder];
  const defaultPlaceholder = getPlaceholder(format, hourCycle);
  const startId = `${name}-start`;
  const endId = `${name}-end`;

  const sideInputProps = (side: TimeRangeSide) => {
    const isStart = side === 'start';
    const input = isStart ? start : end;
    const id = isStart ? startId : endId;
    return {
      ...SIDE_INPUT_STATIC_PROPS,
      ref: isStart ? mergedStartRef : endInputRef,
      id,
      name: id,
      value: input.text,
      placeholder:
        (isStart ? startPlaceholder : endPlaceholder) ?? defaultPlaceholder,
      disabled,
      className: isStart ? classNames?.startInput : classNames?.endInput,
      'aria-label': getSideLabel(label, side),
      'aria-required': required || undefined,
      'aria-expanded': isOpen && activeSide === side,
      'data-testid': `timerangepicker-input-${side}`,
      onFocus: () => handleFocus(side),
      onClick: () => setOpen(true),
      onBlur: (event: FocusEvent<HTMLInputElement>) => {
        // A half-typed or out-of-range time is dropped, not emitted.
        input.clearDraft();
        handleFieldBlur(event);
      },
      onKeyDown: handleKeyDown(side),
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        const typedAtEnd = isTypedAtEnd(event.currentTarget);
        const committed = input.handleChange(event);
        // Finishing the start moves on, but fixing a digit mid-way does not.
        if (isStart && committed && typedAtEnd) focusEnd();
      },
    };
  };

  const handleControlMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    // A click on the padding or the chevron lands on the side last edited.
    const target = event.target as HTMLElement;
    if (disabled || target.closest('input, button')) return;
    event.preventDefault();
    (activeInputRef.current ?? startInputRef.current)?.focus();
  };

  const iconColor = disabled ? theme.colors.grey : theme.colors.greyDarker;

  return (
    <div className={classNames?.root} data-testid="timerangepicker">
      {label && (
        <Label
          htmlFor={startId}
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
        placement="bottom-start"
        offsetOptions={{ mainAxis: 5, crossAxis: endOffset }}>
        <PopoverTrigger asChild>
          <S.Control
            ref={controlRef}
            status={status}
            disabled={disabled}
            height={FIELD_HEIGHTS[size]}
            className={classNames?.control}
            onMouseDown={handleControlMouseDown}>
            <S.SideInput {...sideInputProps('start')} />
            <S.Separator className={classNames?.separator} aria-hidden>
              <Icon name="carrot-right" size={16} color={iconColor} />
            </S.Separator>
            <S.SideInput {...sideInputProps('end')} />
            {showIcon && (
              <Button
                variant="tertiary"
                aria-label={isOpen ? 'Close time picker' : 'Open time picker'}
                aria-expanded={isOpen}
                data-testid="timerangepicker-button"
                disabled={disabled}
                className={classNames?.icon}
                onClick={() => {
                  const target =
                    activeInputRef.current ?? startInputRef.current;
                  target?.focus();
                  setOpen(!isOpen);
                }}
                css={{
                  flexShrink: 0,
                  marginLeft: 8,
                  padding: 0,
                  height: 'auto',
                  '&:focus::before': { display: 'none' },
                }}
                endIcon={
                  icon ?? <Icon name="clock" size={16} color={iconColor} />
                }
              />
            )}
          </S.Control>
        </PopoverTrigger>
        <TimePanelPopoverContent className={classNames?.dropdown}>
          <div ref={panelRef} onBlur={handleFieldBlur}>
            <TimePanel
              value={activeSide === 'start' ? startParts : endParts}
              referenceValue={
                activeSide === 'end' && !endParts ? startParts : undefined
              }
              onChange={(activeSide === 'start' ? start : end).commitPick}
              format={format}
              hourCycle={hourCycle}
              minuteStep={minuteStep}
              secondStep={secondStep}
              range={activeSide === 'start' ? startRange : endRange}
              focusRequest={focusRequest}
              onKeyDown={handlePanelKeyDown}
              data-testid="timerangepicker-panel"
            />
          </div>
        </TimePanelPopoverContent>
      </Popover>
      {helperText && (
        <FormHelperText status={status} disabled={disabled}>
          {helperText}
        </FormHelperText>
      )}
    </div>
  );
};

/**
 * TimeRangePicker - Start and end time in one field, with a shared dropdown
 * of time columns.
 *
 * Type the digits (`0900` → `09:00`) or pick from the hour / minute / second
 * columns; the dropdown opens under the side being edited. Finishing the
 * start (typed in full, or Enter) moves focus to the end. The 12-hour clock
 * adds an AM/PM column, picked rather than typed.
 *
 * Both sides are 24-hour `HH:mm[:ss]` strings in every mode. `onChange`
 * fires only with a complete `[start, end]` pair, and with `undefined` when a
 * complete pair is broken. An end before the start is an overnight range
 * unless `allowOvernight={false}`. Not bound to react-hook-form; in a form,
 * wire it through `Controller`. The forwarded ref points at the start
 * input (what a form focuses on error).
 *
 * @category Form Controls
 * @subcategory Input
 *
 * @example
 * ```tsx
 * const [hours, setHours] = useState<TimeRangeCompleteValue | undefined>([
 *   '09:00',
 *   '18:00',
 * ]);
 * <TimeRangePicker name="hours" label="Working hours" value={hours} onChange={setHours} />
 * ```
 *
 * @example
 * ```tsx
 * // Same-day only, 12-hour clock, 15-minute steps
 * <TimeRangePicker
 *   name="meeting"
 *   hourCycle={12}
 *   minuteStep={15}
 *   allowOvernight={false}
 * />
 * ```
 *
 * @example
 * ```tsx
 * // In a react-hook-form form
 * <Controller
 *   name="shift"
 *   control={control}
 *   render={({ field, fieldState }) => (
 *     <TimeRangePicker
 *       {...field}
 *       label="Shift"
 *       status={fieldState.error ? 'error' : 'basic'}
 *       helperText={fieldState.error?.message}
 *     />
 *   )}
 * />
 * ```
 *
 * @see {@link TimePicker} - The single-time field it shares the columns with
 *
 * @accessibility
 * - Each input is a `combobox` labelled "<label> start" / "<label> end"
 *   ("Start time" / "End time" without a label)
 * - ArrowDown opens the dropdown and moves focus into it; Enter on the start
 *   moves to the end, Enter on the end or Escape closes
 * - Each column is a `listbox`: ArrowUp/ArrowDown/Home/End change it, Tab
 *   moves to the next column
 * - The icon button is labelled "Open time picker" / "Close time picker"
 */
export const TimeRangePicker = forwardRef<
  HTMLInputElement,
  TimeRangePickerProps
>(TimeRangePickerInner);
