import { useState } from 'react';
import { within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DurationField } from './DurationField';
import { DurationFieldProps } from './types';
import { formatDuration, getHourOptions, parseDuration } from './utils';

const setup = (props: Partial<DurationFieldProps> = {}) => {
  const onChange = jest.fn();
  const user = userEvent.setup();
  const result = render(
    <DurationField name="hours" label="Hours" onChange={onChange} {...props} />,
  );
  const input = result.getByTestId('durationfield-input') as HTMLInputElement;
  return { ...result, user, onChange, input };
};

describe('DurationField utils', () => {
  const both = { allowDecimal: true, allowNegative: true };

  it.each([
    ['8:00', 480],
    ['10:5', 605],
    [':35', 35],
    ['120:30', 7230],
    ['3.5', 210],
    ['3,5', 210],
    ['.5', 30],
    ['3.', 180],
    ['7', 420],
    ['-1:15', -75],
    ['-0:00', 0],
    ['  2:30  ', 150],
  ])('parses %j as %d minutes', (text, minutes) => {
    expect(parseDuration(text, both)).toBe(minutes);
  });

  it.each(['2:70', 'abc', '1:2:3', '-', '3.5.1', '1e3'])(
    'rejects %j with null',
    (text) => {
      expect(parseDuration(text, both)).toBeNull();
    },
  );

  it('reads blank text as undefined', () => {
    expect(parseDuration('   ', both)).toBeUndefined();
  });

  it('rejects decimals and negatives when not allowed', () => {
    const strict = { allowDecimal: false, allowNegative: false };
    expect(parseDuration('3.5', strict)).toBeNull();
    expect(parseDuration('-1:00', strict)).toBeNull();
    expect(parseDuration('8', strict)).toBe(480);
  });

  it('formats unpadded H:MM', () => {
    expect(formatDuration(480)).toBe('8:00');
    expect(formatDuration(7230)).toBe('120:30');
    expect(formatDuration(-75)).toBe('-1:15');
    expect(formatDuration(0)).toBe('0:00');
  });

  it('lists every hour that touches [min, max]', () => {
    expect(getHourOptions(0, 120).map(({ hour }) => hour)).toEqual([0, 1, 2]);
    expect(getHourOptions(90, 1440).at(-1)).toEqual({ hour: 24, label: '24' });
    expect(getHourOptions(90, 1440)[0].hour).toBe(1);
  });
});

describe('DurationField', () => {
  it('shows the h:mm placeholder and a decorative icon by default', () => {
    const { input, getByTestId, queryByTestId } = setup();
    expect(input).toHaveAttribute('placeholder', 'h:mm');
    expect(input).not.toHaveAttribute('role', 'combobox');
    expect(getByTestId('durationfield-icon')).toHaveAttribute('aria-hidden');
    expect(queryByTestId('durationfield-button')).not.toBeInTheDocument();
  });

  it('emits minutes while typing and tidies to H:MM on blur', async () => {
    const { user, input, onChange } = setup();
    await user.type(input, '3.5');
    expect(onChange).toHaveBeenLastCalledWith(210);
    expect(input).toHaveValue('3.5');
    await user.tab();
    expect(input).toHaveValue('3:30');
  });

  it('keeps invalid text and emits null, then undefined when cleared', async () => {
    const { user, input, onChange } = setup();
    await user.type(input, '2:70');
    expect(onChange).toHaveBeenLastCalledWith(null);
    await user.tab();
    expect(input).toHaveValue('2:70');
    await user.clear(input);
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it('emits values past 24 hours; range checks are left to the app', async () => {
    const { user, input, onChange } = setup();
    await user.type(input, '120:30');
    expect(onChange).toHaveBeenLastCalledWith(7230);
  });

  it('accepts negatives only with allowNegative', async () => {
    const strict = setup();
    await strict.user.type(strict.input, '-1:00');
    expect(strict.onChange).toHaveBeenLastCalledWith(null);
    strict.unmount();

    const loose = setup({ allowNegative: true });
    await loose.user.type(loose.input, '-1:00');
    expect(loose.onChange).toHaveBeenLastCalledWith(-60);
  });

  it('works controlled: keeps invalid text and follows a reset', async () => {
    const Controlled = () => {
      const [value, setValue] = useState<number | null | undefined>(90);
      return (
        <>
          <DurationField name="hours" value={value} onChange={setValue} />
          <button onClick={() => setValue(undefined)}>reset</button>
          <button onClick={() => setValue(480)}>eight</button>
          <span data-testid="value">{String(value)}</span>
        </>
      );
    };
    const user = userEvent.setup();
    const { getByTestId, getByText } = render(<Controlled />);
    const input = getByTestId('durationfield-input');
    expect(input).toHaveValue('1:30');

    await user.clear(input);
    await user.type(input, 'abc');
    expect(getByTestId('value')).toHaveTextContent('null');
    expect(input).toHaveValue('abc');

    await user.click(getByText('eight'));
    expect(input).toHaveValue('8:00');
    await user.click(getByText('reset'));
    expect(input).toHaveValue('');
  });

  it('clears a valid entry on a reset to null, keeps invalid text', async () => {
    const Controlled = () => {
      const [value, setValue] = useState<number | null | undefined>(null);
      return (
        <>
          <DurationField name="hours" value={value} onChange={setValue} />
          <button onClick={() => setValue(null)}>reset</button>
        </>
      );
    };
    const user = userEvent.setup();
    const { getByTestId, getByText } = render(<Controlled />);
    const input = getByTestId('durationfield-input');
    expect(input).toHaveValue('');

    await user.type(input, '3:00');
    await user.click(getByText('reset'));
    expect(input).toHaveValue('');

    await user.type(input, 'abc');
    await user.click(getByText('reset'));
    expect(input).toHaveValue('abc');
  });

  it('does not rewrite equivalent text when the value echoes back', async () => {
    const Controlled = () => {
      const [value, setValue] = useState<number | null | undefined>();
      return <DurationField name="hours" value={value} onChange={setValue} />;
    };
    const user = userEvent.setup();
    const { getByTestId } = render(<Controlled />);
    const input = getByTestId('durationfield-input');
    await user.type(input, '10:5');
    expect(input).toHaveValue('10:5');
  });

  it('forwards inputProps.inputProps onChange and onBlur', async () => {
    const inputOnChange = jest.fn();
    const inputOnBlur = jest.fn();
    const { user, input } = setup({
      inputProps: {
        inputProps: { onChange: inputOnChange, onBlur: inputOnBlur },
      },
    });
    await user.type(input, '1');
    await user.tab();
    expect(inputOnChange).toHaveBeenCalled();
    expect(inputOnBlur).toHaveBeenCalled();
  });

  describe('with showDropdown', () => {
    it('keeps the dropdown at z-index 100 without zIndexScaleV2', async () => {
      const { user, input, getByTestId } = setup({ showDropdown: true });
      await user.click(input);
      const surface = getByTestId('durationfield-panel').closest(
        '[data-time-panel]',
      )?.parentElement;
      expect(surface).toHaveStyleRule('z-index', '100');
    });

    it('renders hour columns from min to max and minute steps', async () => {
      const { user, input, getByTestId } = setup({
        showDropdown: true,
        max: 8 * 60,
        minuteStep: 15,
      });
      expect(input).toHaveAttribute('role', 'combobox');
      await user.click(input);
      const panel = getByTestId('durationfield-panel');
      const hours = within(panel).getByRole('listbox', { name: 'Hours' });
      const minutes = within(panel).getByRole('listbox', { name: 'Minutes' });
      expect(
        within(hours)
          .getAllByRole('option')
          .map((o) => o.textContent),
      ).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8']);
      expect(within(minutes).getAllByRole('option')).toHaveLength(4);
    });

    it('lists hour 24 by default and clamps a pick past max', async () => {
      const { user, input, getByTestId, onChange } = setup({
        showDropdown: true,
        defaultValue: 90,
      });
      await user.click(input);
      const panel = getByTestId('durationfield-panel');
      await user.click(within(panel).getByRole('option', { name: '24 hours' }));
      expect(onChange).toHaveBeenLastCalledWith(1440);
      expect(input).toHaveValue('24:00');
      const minute30 = within(panel).getByRole('option', {
        name: '30 minutes',
      });
      expect(minute30).toHaveAttribute('aria-disabled', 'true');
    });

    it('picks keep the other column', async () => {
      const { user, input, getByTestId, onChange } = setup({
        showDropdown: true,
        defaultValue: 2 * 60 + 15,
      });
      await user.click(input);
      const panel = getByTestId('durationfield-panel');
      await user.click(
        within(panel).getByRole('option', { name: '45 minutes' }),
      );
      expect(onChange).toHaveBeenLastCalledWith(165);
      expect(input).toHaveValue('2:45');
    });

    it('rounds a fractional value so the panel matches the display', async () => {
      const { user, input, getByTestId, onChange } = setup({
        showDropdown: true,
        defaultValue: 90.5,
      });
      expect(input).toHaveValue('1:31');
      await user.click(input);
      const panel = getByTestId('durationfield-panel');
      expect(
        within(panel).getByRole('option', { name: '31 minutes' }),
      ).toHaveAttribute('aria-selected', 'true');
      await user.click(within(panel).getByRole('option', { name: '2 hours' }));
      expect(onChange).toHaveBeenLastCalledWith(151);
    });

    it('opens on ArrowDown and Escape returns to the input', async () => {
      const { user, input, queryByTestId } = setup({ showDropdown: true });
      input.focus();
      await user.keyboard('{ArrowDown}');
      expect(queryByTestId('durationfield-panel')).toBeInTheDocument();
      await user.keyboard('{Escape}');
      expect(queryByTestId('durationfield-panel')).not.toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it('opens from the icon button', async () => {
      const { user, getByTestId } = setup({ showDropdown: true });
      await user.click(getByTestId('durationfield-button'));
      expect(getByTestId('durationfield-panel')).toBeInTheDocument();
    });

    it('does not open when disabled', async () => {
      const { user, input, queryByTestId } = setup({
        showDropdown: true,
        disabled: true,
      });
      await user.click(input);
      expect(queryByTestId('durationfield-panel')).not.toBeInTheDocument();
    });
  });

  it('never opens a dropdown without showDropdown', async () => {
    const { user, input, queryByTestId, onChange } = setup();
    input.focus();
    await user.keyboard('{ArrowDown}');
    await user.click(input);
    expect(queryByTestId('durationfield-panel')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
