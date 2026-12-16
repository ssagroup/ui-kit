import { ReactNode, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { DateTime } from 'luxon';
import {
  Caption,
  Panel,
  PanelRow,
  Stack,
  storyCanvas,
} from '@storybook-layout';

import Icon from '@components/Icon';
import Button from '@components/Button';
import { SkeletonForm, SkeletonListItem } from '@components/Skeleton';

import { MiniCalendar } from './MiniCalendar';
import { MINI_CALENDAR_EVENT_COLORS } from './styles';
import {
  MiniCalendarDay,
  MiniCalendarEvent,
  MiniCalendarPaletteColor,
  MiniCalendarProps,
} from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_MINI_CALENDAR_PROPS = [
  'month',
  'onMonthChange',
  'days',
  'selectedDate',
  'onDayClick',
  'view',
  'weekStartsOn',
  'weekendDays',
  'today',
  'locale',
];

/** Pinned so the stories look the same every day. */
const TODAY = '2026-12-15';
const MONTH = '2026-12';

const working = (id: number): MiniCalendarEvent => ({
  id: `work-${id}`,
  label: 'Working Time',
  value: '8:00',
  color: 'darkBlue',
  icon: <Icon name="clock" size={16} color="white" />,
});
const vacation = (id: number, value = '8:00'): MiniCalendarEvent => ({
  id: `vacation-${id}`,
  label: 'Vacation',
  value,
  color: 'darkOrange',
  icon: <Icon name="vacation" size={16} color="white" />,
});
const sick = (id: number): MiniCalendarEvent => ({
  id: `sick-${id}`,
  label: 'Sick Leave',
  value: '8:00',
  color: 'red',
  icon: <Icon name="sick-leave" size={16} color="white" />,
});
const holiday = (label: string): MiniCalendarEvent => ({
  id: `holiday-${label}`,
  label,
  color: 'purple',
  icon: <Icon name="calendar" size={16} color="white" />,
});

/**
 * Events like the PeopleOps dashboard for any month: working time on
 * weekdays, a vacation week, a sick day, a half-day split and a holiday.
 */
const sampleDays = (month: string): MiniCalendarDay[] => {
  const start = DateTime.fromISO(month).startOf('month');
  const days: MiniCalendarDay[] = [];
  for (let i = -7; i < start.daysInMonth! + 14; i++) {
    const dt = start.plus({ days: i });
    const date = dt.toISODate()!;
    if (dt.weekday > 5) continue;
    const day = dt.day;
    let events: MiniCalendarEvent[] = [working(i)];
    if (dt.month === start.month) {
      if (day === 7) events = [sick(i)];
      else if (day === 20 || day === 21)
        events = [{ ...working(i), value: '4:00' }, vacation(i, '4:00')];
      else if (day >= 26) events = [vacation(i)];
      else if (day === 22) events = [];
    }
    days.push({ date, events });
  }
  const christmas = `${start.year}-12-25`;
  if (start.month === 12)
    days.push({
      date: christmas,
      nonWorking: true,
      events: [holiday('Christmas Day')],
    });
  return days;
};

/** Holds month and selection state, as an app would. */
const Controlled = ({
  selectable = false,
  initialSelected = null,
  ...props
}: Partial<MiniCalendarProps> & {
  selectable?: boolean;
  initialSelected?: string | null;
}) => {
  const [month, setMonth] = useState(props.month ?? MONTH);
  const [selected, setSelected] = useState<string | null>(initialSelected);
  return (
    <MiniCalendar
      today={TODAY}
      days={sampleDays(month)}
      {...props}
      month={month}
      onMonthChange={(next) => {
        setMonth(next);
        props.onMonthChange?.(next);
      }}
      selectedDate={selectable ? selected : props.selectedDate}
      onDayClick={(date, events) => {
        if (selectable) setSelected(date);
        props.onDayClick?.(date, events);
      }}
    />
  );
};

/** MiniCalendar draws its own card, so it sits on the canvas, not a Panel. */
const Labelled = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <div>
    <Caption style={{ marginBottom: 12 }}>{title}</Caption>
    {children}
  </div>
);

const meta: Meta<typeof MiniCalendar> = {
  title: 'Components/MiniCalendar',
  component: MiniCalendar,
  excludeStories: ['DOCUMENTED_MINI_CALENDAR_PROPS'],
  decorators: [storyCanvas],
  parameters: {
    controls: { include: DOCUMENTED_MINI_CALENDAR_PROPS },
  },
  args: {
    month: MONTH,
    view: 'week',
    weekStartsOn: 1,
    weekendDays: [6, 7],
    today: TODAY,
    locale: 'en-US',
  },
  argTypes: {
    month: { control: 'text' },
    selectedDate: { control: 'text' },
    today: { control: 'text' },
    locale: { control: 'text' },
    view: { control: 'inline-radio', options: ['week', 'workweek'] },
    weekStartsOn: { control: 'select', options: [1, 2, 3, 4, 5, 6, 7] },
    weekendDays: { control: 'object' },
    days: { control: false },
    onMonthChange: { action: 'onMonthChange' },
    onDayClick: { action: 'onDayClick' },
  },
};

export default meta;

type Story = StoryObj<typeof MiniCalendar>;

export const Default: Story = {
  render: (args) => <Controlled key={args.month} {...args} selectable />,
};

/** The full week, and the work week with the weekend columns hidden. */
export const Views: Story = {
  render: () => (
    <PanelRow>
      <Labelled title="view: week (default)">
        <Controlled />
      </Labelled>
      <Labelled title="view: workweek">
        <Controlled view="workweek" />
      </Labelled>
    </PanelRow>
  ),
};

const PALETTE = Object.keys(
  MINI_CALENDAR_EVENT_COLORS,
) as MiniCalendarPaletteColor[];

/**
 * Up to two dots per day; hover a day to see all its events. The second
 * calendar shows every colour of the design's palette, then a theme key and
 * a CSS colour.
 */
export const Events: Story = {
  render: () => {
    const counts: MiniCalendarDay[] = [0, 1, 2, 3, 5].map((count, i) => ({
      date: `2026-12-${String(i + 1).padStart(2, '0')}`,
      events: Array.from({ length: count }, (_, n) => ({
        id: n,
        label: `Event ${n + 1}`,
        value: `${n + 1}:00`,
        color: PALETTE[(n * 3) % PALETTE.length],
      })),
    }));
    const colours: MiniCalendarDay[] = [
      ...PALETTE,
      'blueLighter',
      '#2b2d31',
    ].map((color, i) => ({
      date: `2026-12-${String(i + 1).padStart(2, '0')}`,
      events: [{ id: color, label: color, color }],
    }));
    return (
      <PanelRow>
        <Labelled title="events: 0 / 1 / 2 / 3 / 5 (1st–5th)">
          <Controlled days={counts} />
        </Labelled>
        <Labelled title="color: palette keys, theme key, CSS colour">
          <Controlled days={colours} />
        </Labelled>
        <Labelled title="icon and value are optional">
          <Controlled
            days={[
              {
                date: '2026-12-09',
                events: [
                  working(1),
                  { id: 'plain', label: 'No icon, no value', color: 'cyan' },
                ],
              },
            ]}
          />
        </Labelled>
      </PanelRow>
    );
  },
};

/**
 * A click either just reports the day (e.g. to open a modal) or also selects
 * it through `selectedDate`. Days of the neighbouring months are not
 * clickable.
 */
export const Selection: Story = {
  render: () => {
    const [clicked, setClicked] = useState<string>();
    return (
      <PanelRow>
        <Labelled title="onDayClick only (no selectedDate)">
          <Stack gap={12}>
            <Controlled onDayClick={(date) => setClicked(date)} />
            <Caption>Last click: {clicked ?? '—'}</Caption>
          </Stack>
        </Labelled>
        <Labelled title="selectedDate + onDayClick">
          <Controlled selectable initialSelected="2026-12-05" />
        </Labelled>
      </PanelRow>
    );
  },
};

/** First weekday, weekend days and single non-working dates. */
export const WeekSettings: Story = {
  name: 'Week settings',
  render: () => (
    <PanelRow>
      <Labelled title="weekStartsOn: 1 (default) · Christmas nonWorking">
        <Controlled />
      </Labelled>
      <Labelled title="weekStartsOn: 7 (Sunday)">
        <Controlled weekStartsOn={7} />
      </Labelled>
      <Labelled title="weekendDays: [5, 6] (Fri/Sat)">
        <Controlled weekStartsOn={7} weekendDays={[5, 6]} />
      </Labelled>
    </PanelRow>
  ),
};

/** Month name and weekday letters follow `locale`; `today` pins today. */
export const LocaleAndToday: Story = {
  name: 'Locale and today',
  render: () => (
    <PanelRow>
      <Labelled title="locale: de-DE">
        <Controlled locale="de-DE" />
      </Labelled>
      <Labelled title="locale: uk · today: 2026-12-02">
        <Controlled locale="uk" today="2026-12-02" />
      </Labelled>
    </PanelRow>
  ),
};

const LogTimeExample = () => {
  const [date, setDate] = useState<string | null>(null);
  return (
    <Stack direction="row" gap={24} align="flex-start">
      <Controlled onDayClick={setDate} />
      {date && (
        <Panel
          elevated
          width={360}
          title={`Log time · ${DateTime.fromISO(date).toFormat('d LLL yyyy')}`}>
          <Stack gap={16}>
            <SkeletonForm fields={3} />
            <Button size="small" onClick={() => setDate(null)}>
              Close
            </Button>
          </Stack>
        </Panel>
      )}
    </Stack>
  );
};

/** In real layouts: a dashboard row, and a click opening a log-time modal. */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <Stack gap={32}>
      <Labelled title="Dashboard: calendar next to upcoming events">
        <Stack direction="row" gap={24} align="flex-start">
          <Controlled />
          <Panel title="Upcoming events" width={560}>
            <Stack gap={12}>
              {Array.from({ length: 3 }, (_, i) => (
                <SkeletonListItem key={i} />
              ))}
            </Stack>
          </Panel>
        </Stack>
      </Labelled>
      <Labelled title="Click a day to open a modal with the day preselected">
        <LogTimeExample />
      </Labelled>
    </Stack>
  ),
};
