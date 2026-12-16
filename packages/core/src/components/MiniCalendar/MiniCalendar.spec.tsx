import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { MiniCalendar } from './MiniCalendar';
import { MiniCalendarDay, MiniCalendarProps } from './types';

const DAYS: MiniCalendarDay[] = [
  {
    date: '2026-12-15',
    events: [
      { id: 1, label: 'Working Time', value: '4:00', color: 'darkBlue' },
      { id: 2, label: 'Vacation', value: '4:00', color: 'darkOrange' },
      { id: 3, label: 'Meeting', color: '#ff0000' },
    ],
  },
  { date: '2026-11-30', events: [{ id: 4, label: 'Padding', color: 'red' }] },
  { date: '2026-12-24', nonWorking: true },
];

const setup = (props: Partial<MiniCalendarProps> = {}) => {
  const onMonthChange = jest.fn();
  const onDayClick = jest.fn();
  render(
    <MiniCalendar
      month="2026-12"
      today="2026-12-10"
      days={DAYS}
      onMonthChange={onMonthChange}
      onDayClick={onDayClick}
      {...props}
    />,
  );
  return { onMonthChange, onDayClick };
};

const day = (name: RegExp) => screen.getByRole('button', { name });
const cellOf = (date: string) =>
  document.querySelector(`[data-date="${date}"]`) as HTMLElement;

describe('MiniCalendar', () => {
  it('renders the month title, Monday-first weekdays and 6 weeks', () => {
    setup();
    expect(screen.getByRole('heading')).toHaveTextContent('December2026');
    expect(document.querySelectorAll('[data-date]')).toHaveLength(42);
    expect(cellOf('2026-11-30')).toBeInTheDocument();
    expect(cellOf('2027-01-10')).toBeInTheDocument();
  });

  it('caps the dots at two and names every event on the day', () => {
    setup();
    const cell = day(/December 15, 2026/);
    expect(within(cell).getAllByTestId('mini-calendar-dot')).toHaveLength(2);
    expect(cell).toHaveAccessibleName(
      'Tuesday, December 15, 2026, 3 events: Working Time 4:00, Vacation 4:00, Meeting',
    );
  });

  it('shows all events in the tooltip on hover', async () => {
    const user = userEvent.setup();
    setup();
    await user.hover(day(/December 15, 2026/));
    expect(await screen.findByText('Meeting')).toBeInTheDocument();
    expect(screen.getByText('Working Time')).toBeInTheDocument();
    expect(screen.getAllByText('4:00')).toHaveLength(2);
  });

  it('calls onDayClick with the date and events of a shown-month day', async () => {
    const user = userEvent.setup();
    const { onDayClick } = setup();
    await user.click(day(/December 15, 2026/));
    expect(onDayClick).toHaveBeenCalledWith('2026-12-15', DAYS[0].events);
  });

  it('does not make neighbouring-month days clickable', () => {
    setup();
    expect(cellOf('2026-11-30').tagName).toBe('SPAN');
    expect(
      screen.queryByRole('button', { name: /November 30/ }),
    ).not.toBeInTheDocument();
  });

  it('moves months with the arrows', async () => {
    const user = userEvent.setup();
    const { onMonthChange } = setup();
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(onMonthChange).toHaveBeenLastCalledWith('2026-11');
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(onMonthChange).toHaveBeenLastCalledWith('2027-01');
  });

  it('marks today and the selected day', () => {
    setup({ selectedDate: '2026-12-03' });
    expect(day(/December 10, 2026/)).toHaveAttribute('aria-current', 'date');
    expect(day(/December 3, 2026/)).toHaveAttribute('aria-pressed', 'true');
    expect(day(/December 4, 2026/)).toHaveAttribute('aria-pressed', 'false');
  });

  it('leaves out aria-pressed without selectedDate', () => {
    setup();
    expect(day(/December 3, 2026/)).not.toHaveAttribute('aria-pressed');
  });

  it('starts the week on weekStartsOn', () => {
    setup({ weekStartsOn: 7 });
    // Dec 1, 2026 is a Tuesday: Sunday-first pads with Nov 29 and 30.
    expect(document.querySelector('[data-date]')).toHaveAttribute(
      'data-date',
      '2026-11-29',
    );
  });

  it('hides the weekend columns in the workweek view', () => {
    setup({ view: 'workweek' });
    expect(document.querySelectorAll('[data-date]')).toHaveLength(30);
    expect(cellOf('2026-12-05')).toBeNull();
    expect(cellOf('2026-12-04')).toBeInTheDocument();
  });

  it('hides custom weekend days in the workweek view', () => {
    setup({ view: 'workweek', weekendDays: [5, 6] });
    expect(cellOf('2026-12-04')).toBeNull();
    expect(cellOf('2026-12-06')).toBeInTheDocument();
  });

  it('keeps non-working days clickable', async () => {
    const user = userEvent.setup();
    const { onDayClick } = setup();
    await user.click(day(/December 24, 2026/));
    expect(onDayClick).toHaveBeenCalledWith('2026-12-24', []);
  });

  it('has a single tab stop and moves focus with arrow keys', async () => {
    const user = userEvent.setup();
    setup({ selectedDate: '2026-12-03' });
    await user.tab();
    await user.tab();
    await user.tab();
    expect(day(/December 3, 2026/)).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(day(/December 10, 2026/)).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(day(/December 11, 2026/)).toHaveFocus();
    await user.keyboard('{End}');
    expect(day(/December 31, 2026/)).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(day(/December 31, 2026/)).toHaveFocus();
    await user.keyboard('{Home}');
    expect(day(/December 1, 2026/)).toHaveFocus();
  });

  it('moves focus with arrow keys from a day with events (tooltip trigger)', async () => {
    const user = userEvent.setup();
    setup();
    day(/December 15, 2026/).focus();
    await user.keyboard('{ArrowRight}');
    expect(day(/December 16, 2026/)).toHaveFocus();
    day(/December 15, 2026/).focus();
    await user.keyboard('{ArrowUp}');
    expect(day(/December 8, 2026/)).toHaveFocus();
  });

  it('skips hidden weekend days with arrow keys in the workweek view', async () => {
    const user = userEvent.setup();
    setup({ view: 'workweek', selectedDate: '2026-12-04' });
    day(/December 4, 2026/).focus();
    await user.keyboard('{ArrowRight}');
    expect(day(/December 7, 2026/)).toHaveFocus();
  });

  it('localizes the title', () => {
    setup({ locale: 'de-DE' });
    expect(screen.getByRole('heading')).toHaveTextContent('Dezember2026');
  });
});
