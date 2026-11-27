import { useState } from 'react';
import { within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TimePicker } from './TimePicker';
import { TimePickerProps } from './types';
import {
  alignRangeToFormat,
  caretAfterDigits,
  digitsToParts,
  formatDisplay,
  getPlaceholder,
  parseTime,
  sanitizeDigits,
  toValueString,
} from './utils';

const setup = (props: Partial<TimePickerProps> = {}) => {
  const onChange = jest.fn();
  const user = userEvent.setup();
  const result = render(
    <TimePicker name="time" label="Time" onChange={onChange} {...props} />,
  );
  const input = result.getByTestId('timepicker-input') as HTMLInputElement;
  const open = async () => {
    await user.click(input);
    return result.getByTestId('timepicker-panel');
  };
  return { ...result, user, onChange, input, open };
};

describe('TimePicker utils', () => {
  it('parses 24-hour strings and rejects out-of-range parts', () => {
    expect(parseTime('9')).toEqual({ hour: 9, minute: 0, second: 0 });
    expect(parseTime('09:30')).toEqual({ hour: 9, minute: 30, second: 0 });
    expect(parseTime('23:59:59')).toEqual({ hour: 23, minute: 59, second: 59 });
    expect(parseTime('24:00')).toBeUndefined();
    expect(parseTime('10:60')).toBeUndefined();
    expect(parseTime('10.30')).toBeUndefined();
    expect(parseTime(undefined)).toBeUndefined();
  });

  it('emits a value as long as the format, always 24-hour', () => {
    const parts = { hour: 14, minute: 5, second: 9 };
    expect(toValueString(parts, 'H')).toBe('14:00');
    expect(toValueString(parts, 'HM')).toBe('14:05');
    expect(toValueString(parts, 'HMS')).toBe('14:05:09');
  });

  it('derives the placeholder from format and hourCycle', () => {
    expect(getPlaceholder('H', 24)).toBe('hh');
    expect(getPlaceholder('HM', 24)).toBe('hh:mm');
    expect(getPlaceholder('HMS', 24)).toBe('hh:mm:ss');
    expect(getPlaceholder('HM', 12)).toBe('hh:mm AM');
    expect(getPlaceholder('H', 12)).toBe('hh AM');
  });

  it('displays the 12-hour clock with 12 for midnight and noon', () => {
    expect(formatDisplay({ hour: 0, minute: 5, second: 0 }, 'HM', 12)).toBe(
      '12:05 AM',
    );
    expect(formatDisplay({ hour: 12, minute: 0, second: 0 }, 'H', 12)).toBe(
      '12 PM',
    );
    expect(formatDisplay({ hour: 13, minute: 0, second: 7 }, 'HMS', 12)).toBe(
      '01:00:07 PM',
    );
  });

  it('pads a first digit that can only stand alone and drops overflowing ones', () => {
    expect(sanitizeDigits('9', 'HM', 24)).toBe('09');
    expect(sanitizeDigits('27', 'HM', 24)).toBe('2');
    expect(sanitizeDigits('237', 'HM', 24)).toBe('2307');
    expect(sanitizeDigits('2', 'HM', 12)).toBe('02');
    expect(sanitizeDigits('13', 'HM', 12)).toBe('1');
    expect(sanitizeDigits('00', 'HM', 12)).toBe('0');
    expect(sanitizeDigits('123456', 'HM', 24)).toBe('1234');
    // Idempotent, so the whole string can be re-cleaned every keystroke.
    expect(sanitizeDigits('0907', 'HM', 24)).toBe('0907');
  });

  it('turns complete digits into 24-hour parts', () => {
    expect(digitsToParts('1030', 'HM', 12, 'PM')).toEqual({
      hour: 22,
      minute: 30,
      second: 0,
    });
    expect(digitsToParts('1200', 'HM', 12, 'AM')?.hour).toBe(0);
    expect(digitsToParts('103', 'HM', 24, 'AM')).toBeUndefined();
  });

  it('aligns the range to the format: min rounds up, max rounds down', () => {
    const range = {
      min: { hour: 9, minute: 15, second: 30 },
      max: { hour: 17, minute: 45, second: 30 },
    };
    expect(alignRangeToFormat(range, 'H')).toEqual({
      min: { hour: 10, minute: 0, second: 0 },
      max: { hour: 17, minute: 0, second: 0 },
    });
    expect(alignRangeToFormat(range, 'HM')).toEqual({
      min: { hour: 9, minute: 16, second: 0 },
      max: { hour: 17, minute: 45, second: 0 },
    });
    expect(alignRangeToFormat(range, 'HMS')).toEqual(range);
  });

  it('puts the caret after the n-th digit, never inside AM/PM', () => {
    expect(caretAfterDigits('10:30 AM', 2)).toBe(2);
    expect(caretAfterDigits('10:30 AM', 3)).toBe(4);
    expect(caretAfterDigits('10:30 AM', 9)).toBe(5);
  });
});

describe('TimePicker', () => {
  it('uses the derived placeholder unless one is passed', () => {
    const { input, unmount } = setup({ format: 'HMS', hourCycle: 12 });
    expect(input).toHaveAttribute('placeholder', 'hh:mm:ss AM');
    unmount();

    const custom = setup({ placeholder: 'Pick a time' });
    expect(custom.input).toHaveAttribute('placeholder', 'Pick a time');
  });

  it('formats typed digits and emits once the time is complete', async () => {
    const { user, input, onChange } = setup();

    await user.type(input, '9');
    expect(input).toHaveValue('09');
    expect(onChange).not.toHaveBeenCalled();

    await user.type(input, '45');
    expect(input).toHaveValue('09:45');
    expect(onChange).toHaveBeenLastCalledWith('09:45');
  });

  it('keeps AM/PM out of typing and appends the current meridiem', async () => {
    const { user, input, onChange } = setup({
      hourCycle: 12,
      defaultValue: '15:00',
    });
    expect(input).toHaveValue('03:00 PM');

    await user.clear(input);
    await user.type(input, '0815');
    expect(input).toHaveValue('08:15 PM');
    expect(onChange).toHaveBeenLastCalledWith('20:15');
  });

  it('drops a half-typed time on blur and emits undefined when cleared', async () => {
    const { user, input, onChange } = setup({ defaultValue: '10:30' });

    await user.clear(input);
    expect(onChange).toHaveBeenLastCalledWith(undefined);

    await user.type(input, '11');
    expect(input).toHaveValue('11');
    await user.tab();
    expect(input).toHaveValue('');
  });

  it('does not emit a typed time outside minTime/maxTime', async () => {
    const { user, input, onChange } = setup({
      minTime: '09:00',
      maxTime: '17:00',
    });

    await user.type(input, '1830');
    expect(onChange).not.toHaveBeenCalled();
    await user.tab();
    expect(input).toHaveValue('');
  });

  it('renders the columns for the format and hour cycle', async () => {
    const { open } = setup({ format: 'HMS', hourCycle: 12 });
    const panel = await open();

    const columns = within(panel).getAllByRole('listbox');
    expect(columns.map((column) => column.getAttribute('aria-label'))).toEqual([
      'Hours',
      'Minutes',
      'Seconds',
      'AM/PM',
    ]);
    const hourLabels = within(columns[0])
      .getAllByRole('option')
      .map((option) => option.textContent);
    expect(hourLabels.slice(0, 3)).toEqual(['12', '01', '02']);
    expect(hourLabels).toHaveLength(12);
  });

  it('picks from the columns, keeping the other parts', async () => {
    const { open, user, input, onChange } = setup({ defaultValue: '10:30' });
    const panel = await open();

    await user.click(within(panel).getByLabelText('14 hours'));
    expect(onChange).toHaveBeenLastCalledWith('14:30');
    await user.click(within(panel).getByLabelText('05 minutes'));
    expect(onChange).toHaveBeenLastCalledWith('14:05');
    expect(input).toHaveValue('14:05');
  });

  it('switches AM/PM from the panel', async () => {
    const { open, user, onChange } = setup({
      hourCycle: 12,
      defaultValue: '09:15',
    });
    const panel = await open();

    await user.click(within(panel).getByLabelText('PM'));
    expect(onChange).toHaveBeenLastCalledWith('21:15');
  });

  it('highlights the step below a value between steps without changing it', async () => {
    const { open, onChange, input } = setup({
      defaultValue: '10:07',
      minuteStep: 15,
    });
    const panel = await open();

    expect(within(panel).getByLabelText('00 minutes')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      within(panel).queryByLabelText('07 minutes'),
    ).not.toBeInTheDocument();
    expect(input).toHaveValue('10:07');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables options outside minTime/maxTime', async () => {
    const { open } = setup({
      defaultValue: '09:30',
      minTime: '09:15',
      maxTime: '17:00',
    });
    const panel = await open();

    expect(within(panel).getByLabelText('08 hours')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(within(panel).getByLabelText('18 hours')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(within(panel).getByLabelText('10 minutes')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(within(panel).getByLabelText('15 minutes')).not.toHaveAttribute(
      'aria-disabled',
    );
  });

  it('clamps a pick that would leave the range', async () => {
    const { open, user, onChange } = setup({
      defaultValue: '10:05',
      minTime: '09:15',
    });
    const panel = await open();

    await user.click(within(panel).getByLabelText('09 hours'));
    expect(onChange).toHaveBeenLastCalledWith('09:15');
  });

  it('never emits a time below minTime once cut to the format', async () => {
    const { open, user, onChange } = setup({ format: 'H', minTime: '09:15' });
    const panel = await open();

    expect(within(panel).getByLabelText('09 hours')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await user.click(within(panel).getByLabelText('10 hours'));
    expect(onChange).toHaveBeenLastCalledWith('10:00');
  });

  it('does not emit a typed time below minTime once cut to the format', async () => {
    const { user, input, onChange } = setup({ format: 'H', minTime: '09:15' });

    await user.type(input, '09');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables every option when the aligned range is empty', async () => {
    const { open, user, onChange } = setup({
      format: 'H',
      minTime: '09:15',
      maxTime: '09:45',
    });
    const panel = await open();

    within(panel)
      .getAllByRole('option')
      .forEach((option) =>
        expect(option).toHaveAttribute('aria-disabled', 'true'),
      );
    // Keyboard picks skip disabled options, so nothing can be emitted.
    within(panel).getByRole('listbox', { name: 'Hours' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('forwards inputProps.inputProps onChange and onBlur', async () => {
    const onInputChange = jest.fn();
    const onInputBlur = jest.fn();
    const { user, input } = setup({
      inputProps: {
        inputProps: { onChange: onInputChange, onBlur: onInputBlur },
      },
    });

    await user.type(input, '1');
    expect(onInputChange).toHaveBeenCalledTimes(1);
    await user.tab();
    expect(onInputBlur).toHaveBeenCalledTimes(1);
  });

  it('moves focus into the columns on every ArrowDown, not only the first', async () => {
    const { user, input, getByTestId } = setup({ defaultValue: '10:00' });

    input.focus();
    await user.keyboard('{ArrowDown}');
    const hours = within(getByTestId('timepicker-panel')).getByRole('listbox', {
      name: 'Hours',
    });
    expect(hours).toHaveFocus();

    // Back to the input while the panel stays open, then ArrowDown again.
    await user.click(input);
    expect(input).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(hours).toHaveFocus();
  });

  it('works controlled, including a reset to undefined', async () => {
    const Controlled = () => {
      const [time, setTime] = useState<string | undefined>('08:00');
      return (
        <>
          <TimePicker name="time" value={time} onChange={setTime} />
          <button type="button" onClick={() => setTime(undefined)}>
            reset
          </button>
        </>
      );
    };
    const user = userEvent.setup();
    const { getByTestId, getByText } = render(<Controlled />);
    const input = getByTestId('timepicker-input');

    expect(input).toHaveValue('08:00');
    await user.click(getByText('reset'));
    expect(input).toHaveValue('');
  });

  it('opens on ArrowDown, moves focus in, and Escape returns to the input', async () => {
    const { user, input, getByTestId, onChange, queryByTestId } = setup({
      defaultValue: '10:00',
    });

    input.focus();
    await user.keyboard('{ArrowDown}');
    const hours = within(getByTestId('timepicker-panel')).getByRole('listbox', {
      name: 'Hours',
    });
    expect(hours).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('11:00');

    await user.keyboard('{Escape}');
    expect(queryByTestId('timepicker-panel')).not.toBeInTheDocument();
    expect(input).toHaveFocus();
  });

  it('opens from the icon and accepts a custom icon', async () => {
    const user = userEvent.setup();
    const { getByTestId, getByText } = render(
      <TimePicker name="time" icon={<span>custom</span>} />,
    );

    expect(getByText('custom')).toBeInTheDocument();
    await user.click(getByTestId('timepicker-button'));
    expect(getByTestId('timepicker-panel')).toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    const { user, input, queryByTestId } = setup({ disabled: true });

    await user.click(input);
    expect(queryByTestId('timepicker-panel')).not.toBeInTheDocument();
  });

  it('calls onOpen and onClose', async () => {
    const onOpen = jest.fn();
    const onClose = jest.fn();
    const { user, open } = setup({ onOpen, onClose });

    await open();
    expect(onOpen).toHaveBeenCalledTimes(1);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
