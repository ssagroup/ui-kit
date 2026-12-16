// Dev-only story (see "Dev-only stories" in .storybook/main.ts): MiniCalendar
// in real consumer layouts and awkward parents, to eyeball sizing, states and
// the tooltip after a change. Not part of the published Storybook.
import { CSSProperties, ReactNode, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';

import Icon from '@components/Icon';

import { MiniCalendar } from './MiniCalendar';
import { MiniCalendarDay, MiniCalendarProps } from './types';

const meta: Meta = {
  title: 'Dev Playground/MiniCalendar',
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj;

const page: CSSProperties = {
  background: '#eef1f7',
  padding: 24,
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))',
  gap: 32,
  alignItems: 'start',
};

const Case = ({
  title,
  note,
  children,
  style,
}: {
  title: string;
  note: string;
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <section>
    <h4 style={{ margin: '0 0 4px', fontSize: 14 }}>{title}</h4>
    <p style={{ margin: '0 0 12px', fontSize: 12, color: '#55575a' }}>{note}</p>
    <div style={{ outline: '1px dashed #f0a', ...style }}>{children}</div>
  </section>
);

const DAYS: MiniCalendarDay[] = [
  {
    date: '2026-12-15',
    events: [
      {
        id: 1,
        label: 'Working Time',
        value: '4:00',
        color: 'darkBlue',
        icon: <Icon name="clock" size={16} color="white" />,
      },
      {
        id: 2,
        label: 'Vacation',
        value: '4:00',
        color: 'darkOrange',
        icon: <Icon name="vacation" size={16} color="white" />,
      },
    ],
  },
  {
    date: '2026-12-16',
    events: [
      {
        id: 1,
        label: 'Quarterly performance review with the whole delivery team',
        value: '12:30 – 14:00',
        color: 'violet',
      },
      { id: 2, label: <strong>Node label</strong>, color: 'yellow' },
      { id: 3, label: 'Third event', color: 'cyan' },
      { id: 4, label: 'Fourth event', color: 'pink' },
    ],
  },
  { date: '2026-12-24', nonWorking: true },
  { date: '2026-12-31', events: [{ id: 1, label: 'Party', color: 'red' }] },
];

const Calendar = (props: Partial<MiniCalendarProps>) => {
  const [month, setMonth] = useState(props.month ?? '2026-12');
  const [selected, setSelected] = useState<string | null>(
    props.selectedDate ?? null,
  );
  return (
    <MiniCalendar
      today="2026-12-15"
      days={DAYS}
      {...props}
      month={month}
      onMonthChange={setMonth}
      selectedDate={selected}
      onDayClick={setSelected}
    />
  );
};

export const Playground: Story = {
  render: () => (
    <div style={page}>
      <Case
        title="Design width"
        note="332px card, 40px cells; matches Figma. Hover 15 and 16 for tooltips.">
        <Calendar />
      </Case>
      <Case
        title="Stretched to a 420px grid column"
        note="width: 100% via css; columns stretch, cells stay 40px tall.">
        <Calendar css={{ width: '100%' }} />
      </Case>
      <Case
        title="Workweek in a 332px card"
        note="5 columns stretch to ~56px, as in the Figma 5-day variant.">
        <Calendar view="workweek" />
      </Case>
      <Case
        title="Narrow parent (280px)"
        note="Card keeps its 332px and overflows; columns never shrink below 40px.">
        <div style={{ width: 280 }}>
          <Calendar />
        </div>
      </Case>
      <Case
        title="Flex row, align-items: center"
        note="Card keeps its width and is not stretched in height.">
        <div style={{ display: 'flex', alignItems: 'center', height: 460 }}>
          <Calendar />
        </div>
      </Case>
      <Case
        title="Today is also selected"
        note="Today's dark fill wins; dots stay white rings.">
        <Calendar selectedDate="2026-12-15" />
      </Case>
      <Case
        title="Long labels, node label, 4 events (hover 16)"
        note="Two dots; the tooltip grows to fit and lists all four.">
        <Calendar />
      </Case>
      <Case
        title="Short month: February 2027"
        note="Starts on Monday, 4 own weeks; still 6 rows so the height is stable.">
        <Calendar month="2027-02" />
      </Case>
      <Case
        title="Invalid month string"
        note="Falls back to the current month instead of crashing.">
        <MiniCalendar month="not-a-month" onMonthChange={() => {}} />
      </Case>
      <Case
        title="Arabic locale, Saturday start, Fri/Sat weekend"
        note="Month name and weekday letters localized; Fri/Sat greyed.">
        <Calendar locale="ar" weekStartsOn={6} weekendDays={[5, 6]} />
      </Case>
    </div>
  ),
};
