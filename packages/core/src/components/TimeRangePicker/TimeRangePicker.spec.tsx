import { useState } from 'react';
import { within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TimeRangePicker } from './TimeRangePicker';
import { TimeRangeCompleteValue, TimeRangePickerProps } from './types';

const setup = (props: Partial<TimeRangePickerProps> = {}) => {
  const onChange = jest.fn();
  const user = userEvent.setup();
  const result = render(
    <TimeRangePicker
      name="range"
      label="Shift"
      onChange={onChange}
      {...props}
    />,
  );
  const start = result.getByTestId(
    'timerangepicker-input-start',
  ) as HTMLInputElement;
  const end = result.getByTestId(
    'timerangepicker-input-end',
  ) as HTMLInputElement;
  const panel = () => result.getByTestId('timerangepicker-panel');
  return { ...result, user, onChange, start, end, panel };
};

describe('TimeRangePicker', () => {
  it('derives placeholders and names both inputs', () => {
    const { start, end } = setup({ hourCycle: 12 });
    expect(start).toHaveAttribute('placeholder', 'hh:mm AM');
    expect(end).toHaveAttribute('placeholder', 'hh:mm AM');
    expect(start).toHaveAccessibleName('Shift start');
    expect(end).toHaveAccessibleName('Shift end');
  });

  it('accepts one placeholder or a pair', () => {
    const { start, end, rerender } = setup({ placeholder: '--' });
    expect(start).toHaveAttribute('placeholder', '--');
    expect(end).toHaveAttribute('placeholder', '--');
    rerender(<TimeRangePicker name="range" placeholder={['From', 'To']} />);
    expect(start).toHaveAttribute('placeholder', 'From');
    expect(end).toHaveAttribute('placeholder', 'To');
  });

  it('emits only once both sides are complete', async () => {
    const { user, start, end, onChange } = setup();
    await user.click(start);
    await user.keyboard('0900');
    expect(start.value).toBe('09:00');
    expect(onChange).not.toHaveBeenCalled();

    // Finishing the start moved focus to the end.
    expect(end).toHaveFocus();
    await user.keyboard('1730');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(['09:00', '17:30']);
  });

  it('emits undefined once when a complete range is broken', async () => {
    const { user, end, onChange } = setup({
      defaultValue: ['09:00', '17:00'],
    });
    await user.clear(end);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it('does not jump to the end when a start digit is fixed mid-way', async () => {
    const { user, start, onChange } = setup({
      defaultValue: ['09:00', '17:00'],
    });
    await user.click(start);
    start.setSelectionRange(1, 2);
    await user.keyboard('8');
    expect(start.value).toBe('08:00');
    expect(start).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith(['08:00', '17:00']);
  });

  it('moves to the end on Enter in the start and closes on Enter in the end', async () => {
    const { user, start, end, queryByTestId } = setup();
    await user.click(start);
    expect(queryByTestId('timerangepicker-panel')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(end).toHaveFocus();
    expect(queryByTestId('timerangepicker-panel')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(queryByTestId('timerangepicker-panel')).not.toBeInTheDocument();
  });

  it('picks into the side being edited', async () => {
    const { user, start, end, panel, onChange } = setup({
      defaultValue: ['09:00', undefined],
    });
    await user.click(end);
    await user.click(within(panel()).getByLabelText('18 hours'));
    expect(end.value).toBe('18:00');
    expect(start.value).toBe('09:00');
    expect(onChange).toHaveBeenLastCalledWith(['09:00', '18:00']);
  });

  it('allows an overnight range by default', async () => {
    const { user, end, onChange } = setup({
      defaultValue: ['22:00', undefined],
    });
    await user.click(end);
    await user.keyboard('0600');
    expect(onChange).toHaveBeenLastCalledWith(['22:00', '06:00']);
  });

  describe('allowOvernight={false}', () => {
    it('disables end options before the start and drops a typed one', async () => {
      const { user, end, panel, onChange } = setup({
        allowOvernight: false,
        defaultValue: ['10:30', undefined],
      });
      await user.click(end);
      expect(within(panel()).getByLabelText('09 hours')).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      expect(within(panel()).getByLabelText('11 hours')).not.toHaveAttribute(
        'aria-disabled',
      );

      await user.keyboard('0800');
      await user.tab();
      expect(end.value).toBe('');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('clears the end when the start moves past it', async () => {
      const { user, start, end, onChange } = setup({
        allowOvernight: false,
        defaultValue: ['09:00', '10:00'],
      });
      await user.clear(start);
      expect(onChange).toHaveBeenLastCalledWith(undefined);
      await user.keyboard('1100');
      expect(end.value).toBe('');
      expect(onChange).toHaveBeenCalledTimes(1);
    });
  });

  it('works controlled and keeps a filled side when undefined is echoed back', async () => {
    const Controlled = () => {
      const [value, setValue] = useState<TimeRangeCompleteValue | undefined>([
        '09:00',
        '17:00',
      ]);
      return (
        <>
          <TimeRangePicker name="range" value={value} onChange={setValue} />
          <button type="button" onClick={() => setValue(['08:00', '16:00'])}>
            set
          </button>
          <button type="button" onClick={() => setValue(undefined)}>
            reset
          </button>
        </>
      );
    };
    const user = userEvent.setup();
    const { getByTestId, getByText } = render(<Controlled />);
    const start = getByTestId(
      'timerangepicker-input-start',
    ) as HTMLInputElement;
    const end = getByTestId('timerangepicker-input-end') as HTMLInputElement;

    await user.clear(end);
    expect(end.value).toBe('');
    expect(start.value).toBe('09:00');

    await user.click(getByText('set'));
    expect([start.value, end.value]).toEqual(['08:00', '16:00']);

    await user.click(getByText('reset'));
    expect([start.value, end.value]).toEqual(['', '']);
  });

  it('rolls back an edit the controlled parent does not take', async () => {
    const user = userEvent.setup();
    const { getByTestId } = render(
      <TimeRangePicker
        name="range"
        value={['09:00', '17:00']}
        onChange={() => undefined}
      />,
    );
    const end = getByTestId('timerangepicker-input-end') as HTMLInputElement;
    await user.click(end);
    await user.clear(end);
    expect(end.value).toBe('17:00');
  });

  it('normalises incoming values to the format and drops unparseable ones', async () => {
    const { user, start, end, onChange } = setup({
      defaultValue: ['09:30:00', 'foo'],
    });
    expect(start.value).toBe('09:30');
    expect(end.value).toBe('');
    await user.click(end);
    await user.keyboard('1800');
    expect(onChange).toHaveBeenLastCalledWith(['09:30', '18:00']);
  });

  it('calls onBlur only when focus leaves the field and its dropdown', async () => {
    const onBlur = jest.fn();
    const user = userEvent.setup();
    const { getByTestId, getByText } = render(
      <>
        <TimeRangePicker name="range" onBlur={onBlur} />
        <button type="button">outside</button>
      </>,
    );
    await user.click(getByTestId('timerangepicker-input-start'));
    await user.keyboard('0900');
    expect(getByTestId('timerangepicker-input-end')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(onBlur).not.toHaveBeenCalled();

    await user.click(getByText('outside'));
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('opens from the icon and not when disabled', async () => {
    const { user, getByTestId, queryByTestId, rerender } = setup();
    await user.click(getByTestId('timerangepicker-button'));
    expect(queryByTestId('timerangepicker-panel')).toBeInTheDocument();

    rerender(<TimeRangePicker name="range" disabled />);
    expect(getByTestId('timerangepicker-input-start')).toBeDisabled();
    expect(getByTestId('timerangepicker-button')).toBeDisabled();
  });

  it('forwards the ref to the start input', () => {
    const ref = { current: null as HTMLInputElement | null };
    const { getByTestId } = render(<TimeRangePicker name="range" ref={ref} />);
    expect(ref.current).toBe(getByTestId('timerangepicker-input-start'));
  });
});
