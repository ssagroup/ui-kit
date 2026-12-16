import { ReactNode, useRef, useState } from 'react';
import { DateTime } from 'luxon';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { Caption, Panel, Stack, storyCanvas } from '@storybook-layout';

import Button from '@components/Button';
import { IconButton } from '@components/IconButton';
import { SkeletonForm } from '@components/Skeleton';

import { Calendar } from './Calendar';
import { CalendarEventDetails } from './CalendarEventDetails';
import {
  CalendarColor,
  CalendarDayProps,
  CalendarEvent,
  CalendarProps,
  CalendarRange,
  CalendarView,
} from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_CALENDAR_PROPS = [
  'events',
  'defaultView',
  'views',
  'toolbar',
  'loading',
  'variant',
  'weekdays',
  'maxEventsPerDay',
  'timeFormat',
  'dayHeader',
  'locale',
  'eventDetailsDisplay',
  'resizableHours',
  'timeZoneSelector',
  'onAddEvent',
  'onEventClick',
  'onTaskToggle',
  'onDayClick',
  'onViewChange',
  'onDateChange',
  'onRangeChange',
];

const COLORS: CalendarColor[] = [
  'purple',
  'blue',
  'lightBlue',
  'turquoise',
  'cyan',
  'green',
  'yellow',
  'orange',
  'red',
];

const today = DateTime.now().startOf('day');
const logAdd = (date: Date) => console.log('add', date);
const monthStart = today.startOf('month');
const at = (day: DateTime, time: string) => `${day.toISODate()}T${time}`;
const isWorkday = (day: DateTime) => day.weekday <= 5;

/** Every working day of the month, skipping the dates in `except`. */
const workdays = (except: number[] = []) => {
  const days: DateTime[] = [];
  for (
    let d = monthStart;
    d.hasSame(monthStart, 'month');
    d = d.plus({ days: 1 })
  ) {
    if (isWorkday(d) && !except.includes(d.day)) days.push(d);
  }
  return days;
};

// ─── Events calendar ────────────────────────────────────────────────────────

const meetingTitles = ['Standup', 'Design review', 'Planning', '1:1', 'Retro'];

const regularEvents: CalendarEvent[] = workdays()
  .flatMap((day, index) => {
    const list: CalendarEvent[] = [
      {
        id: `standup-${day.day}`,
        title: 'Standup',
        start: at(day, '09:30'),
        end: at(day, '09:45'),
        color: 'purple',
      },
    ];
    if (index % 2 === 0) {
      list.push({
        id: `meeting-${day.day}`,
        title: meetingTitles[index % meetingTitles.length],
        start: at(day, '13:00'),
        end: at(day, '14:00'),
        color: COLORS[(index + 1) % COLORS.length],
      });
    }
    if (index % 3 === 0) {
      list.push({
        id: `task-${day.day}`,
        title: 'Send report',
        start: day.toISODate() ?? '',
        allDay: true,
        kind: 'task',
        completed: index % 2 === 0,
        color: 'green',
      });
    }
    if (index === 4) {
      list.push(
        ...['Interview', 'Demo', 'Coffee chat', 'Workshop'].map((title, i) => ({
          id: `busy-${i}`,
          title,
          start: at(day, `${15 + i}:00`),
          color: COLORS[i + 3],
        })),
      );
    }
    return list;
  })
  .concat([
    {
      id: 'offsite',
      title: 'Team offsite',
      start: monthStart.plus({ days: 13 }).toISODate() ?? '',
      end: monthStart.plus({ days: 15 }).toISODate() ?? '',
      allDay: true,
      color: 'turquoise',
    },
    {
      id: 'trip',
      title: 'Business trip',
      start: at(monthStart.plus({ days: 20 }), '18:00'),
      end: at(monthStart.plus({ days: 22 }), '12:00'),
      color: 'orange',
    },
  ]);

// ─── Time tracker ───────────────────────────────────────────────────────────

const activities = ['Development', 'Code review', 'Meetings', 'Support'];
const leave: Record<number, CalendarDayProps['highlight']> = {
  3: { color: 'yellow', icon: 'vacation', label: 'Vacation', trailing: '8:00' },
  9: { color: 'red', icon: 'day-off', label: 'Day Off', trailing: '8:00' },
  16: { color: 'purple', icon: 'party', label: 'Holiday', trailing: '8:00' },
  22: {
    color: 'turquoise',
    icon: 'sick-leave',
    label: 'Sick Leave',
    trailing: '8:00',
  },
};
const leaveDays = Object.keys(leave).map(Number);

type TimeLog = { hours: number };

const timeLogs: CalendarEvent<TimeLog>[] = workdays(leaveDays)
  .filter((day) => day <= today)
  .flatMap((day, index) => {
    const split = index % 3 === 0 ? [8] : index % 3 === 1 ? [5, 3] : [4, 2, 2];
    return split.map((hours, i) => ({
      id: `log-${day.day}-${i}`,
      title: activities[(index + i) % activities.length],
      start: day.toISODate() ?? '',
      allDay: true,
      color: COLORS[(index + i) % COLORS.length],
      trailing: `${hours}:00`,
      data: { hours },
    }));
  });

const sumHours = (events: CalendarEvent<TimeLog>[]) =>
  events.reduce((total, event) => total + (event.data?.hours ?? 0), 0);

/** Leave days count as 8 hours each in this example. */
const weekHours = (week: { days: Date[]; events: CalendarEvent<TimeLog>[] }) =>
  sumHours(week.events) +
  week.days.filter((date) => {
    const day = DateTime.fromJSDate(date);
    return day.hasSame(monthStart, 'month') && leaveDays.includes(day.day);
  }).length *
    8;

const reported = sumHours(timeLogs) + leaveDays.length * 8;

// ─── Day view ───────────────────────────────────────────────────────────────

const dayEvents: CalendarEvent[] = [
  {
    id: 'log',
    title: 'Development',
    start: today.toISODate() ?? '',
    allDay: true,
    color: 'purple',
    trailing: '2:30',
  },
  {
    id: 'sync',
    title: 'Team sync',
    start: at(today, '09:00'),
    end: at(today, '10:00'),
    color: 'blue',
  },
  {
    id: 'task-1',
    title: 'Prepare release notes',
    start: at(today, '10:00'),
    end: at(today, '11:00'),
    kind: 'task',
    color: 'purple',
  },
  {
    id: 'task-2',
    title: 'Reply to support',
    start: at(today, '11:00'),
    end: at(today, '11:30'),
    kind: 'task',
    completed: true,
    color: 'cyan',
  },
  {
    id: 'quick',
    title: 'Quick call',
    start: at(today, '12:00'),
    end: at(today, '12:15'),
    color: 'orange',
  },
  {
    id: 'review',
    title: 'Design review',
    start: at(today, '14:00'),
    end: at(today, '15:30'),
    color: 'green',
    trailing: '+3',
  },
  {
    id: 'overlap',
    title: 'Interview',
    start: at(today, '14:30'),
    end: at(today, '15:30'),
    color: 'red',
  },
];

const localZone = DateTime.local().zoneName ?? 'UTC';

const longEvents: CalendarEvent[] = [
  {
    id: 'workshop',
    title: 'Quarterly planning workshop with the product and design teams',
    start: at(today, '16:00'),
    end: at(today, '19:00'),
    color: 'purple',
  },
];

const timedDayEvents = [
  ...dayEvents.filter((event) => !event.allDay),
  ...longEvents,
];

type Meeting = { location: string; organiser: string; notes?: string };

const meetings: CalendarEvent<Meeting>[] = regularEvents.map((event, i) => ({
  ...event,
  data: {
    location: i % 2 ? 'Room 4' : 'Online',
    organiser: i % 3 ? 'Olena K.' : 'Andrii P.',
    notes:
      i % 4 === 0 ? 'Bring the latest numbers.\nAgenda in the doc.' : undefined,
  },
}));

/**
 * Calendar draws its own white card, so it sits on the canvas under a
 * caption rather than in a Panel.
 */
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

/** Events in state, so adding and ticking tasks work. */
const EventsCalendar = (props: Partial<CalendarProps>) => {
  const [events, setEvents] = useState(props.events ?? regularEvents);
  return (
    <Calendar
      {...props}
      events={events}
      onAddEvent={(date) => {
        props.onAddEvent?.(date);
        setEvents((list) => [
          ...list,
          {
            id: `new-${list.length}`,
            title: 'New event',
            start: date,
            allDay: true,
            color: 'orange',
          },
        ]);
      }}
      onEventClick={(event, info) => {
        props.onEventClick?.(event, info);
        console.log('event', event);
      }}
      onTaskToggle={(task, completed) => {
        props.onTaskToggle?.(task, completed);
        setEvents((list) =>
          list.map((item) =>
            item.id === task.id ? { ...item, completed } : item,
          ),
        );
      }}
    />
  );
};

const meta: Meta<typeof Calendar> = {
  title: 'Widgets/Calendar',
  component: Calendar,
  excludeStories: ['DOCUMENTED_CALENDAR_PROPS'],
  decorators: [storyCanvas],
  parameters: { controls: { include: DOCUMENTED_CALENDAR_PROPS } },
  // No `view` / `date` arg: their presence makes the calendar controlled.
  args: {
    defaultView: 'month',
    toolbar: false,
    loading: false,
    variant: 'events',
    weekdays: 7,
    maxEventsPerDay: 3,
    timeFormat: '24h',
    dayHeader: 'monthYear',
    eventDetailsDisplay: 'popover',
    resizableHours: false,
    timeZoneSelector: false,
  },
  argTypes: {
    defaultView: { options: ['month', 'day'], control: 'inline-radio' },
    views: { control: 'object' },
    variant: { options: ['events', 'timeTracker'], control: 'inline-radio' },
    weekdays: { options: [5, 7], control: 'inline-radio' },
    maxEventsPerDay: { control: 'number' },
    timeFormat: { options: ['24h', '12h'], control: 'inline-radio' },
    dayHeader: { options: ['monthYear', 'weekday'], control: 'inline-radio' },
    locale: { control: 'text' },
    eventDetailsDisplay: {
      options: ['popover', 'modal'],
      control: 'inline-radio',
    },
    events: { control: false },
    onAddEvent: { action: 'onAddEvent' },
    onEventClick: { action: 'onEventClick' },
    onTaskToggle: { action: 'onTaskToggle' },
    onDayClick: { action: 'onDayClick' },
    onViewChange: { action: 'onViewChange' },
    onDateChange: { action: 'onDateChange' },
    onRangeChange: { action: 'onRangeChange' },
  },
};
export default meta;

type Story = StoryObj<typeof Calendar>;

/**
 * A plain events calendar. Timed entries lead with their start time; tasks
 * get a checkbox; a busy day collapses into "+N more". Multi-day entries (the
 * offsite, the business trip) repeat on each day, with chevrons where they
 * continue. Hover a day for its add button.
 */
export const Default: Story = {
  render: (args) => <EventsCalendar key={String(args.defaultView)} {...args} />,
};

const holidayHighlight = (): CalendarDayProps => ({
  highlight: { color: 'purple', icon: 'party', label: 'Company holiday' },
});

/**
 * The month and the day view. The day view puts entries on an hour
 * timeline: untimed entries and the highlight sit above 00:00, overlapping
 * entries share the width, and a line marks the current time. With no height
 * of its own it shows twelve hours and scrolls. `dayHeader` and `timeFormat`
 * change its header and hour labels.
 */
export const Views: Story = {
  render: () => (
    <Stack gap={32}>
      <Labelled title="view: month (default)">
        <EventsCalendar view="month" />
      </Labelled>
      <Labelled title="view: day · dayHeader: monthYear · timeFormat: 24h (defaults)">
        <EventsCalendar
          view="day"
          events={dayEvents}
          getDayProps={holidayHighlight}
        />
      </Labelled>
      <Labelled title="view: day · dayHeader: weekday · timeFormat: 12h">
        <EventsCalendar
          view="day"
          dayHeader="weekday"
          timeFormat="12h"
          events={dayEvents}
          getDayProps={holidayHighlight}
        />
      </Labelled>
    </Stack>
  ),
};

const TimeTrackerCalendar = (props: Partial<CalendarProps<TimeLog>>) => (
  <Calendar<TimeLog>
    variant="timeTracker"
    {...props}
    events={timeLogs}
    renderWeekTotal={(week) => `${weekHours(week)} hr(s)`}
    footer={
      <>
        <span>
          Monthly Norm: <strong>174:00</strong>
        </span>
        <span>
          Reported <strong>{reported}:00</strong>
        </span>
      </>
    }
    getDayProps={(date) => {
      const day = DateTime.fromJSDate(date);
      if (!day.hasSame(monthStart, 'month')) return undefined;
      return { highlight: leave[day.day] };
    }}
    maxAddDate={today.toJSDate()}
    onAddEvent={props.onAddEvent ?? logAdd}
    onEventClick={props.onEventClick ?? ((event) => console.log('log', event))}
  />
);

/**
 * The PeopleOps time tracker built from the generic pieces: untimed entries
 * with their durations in `trailing`, leave days as `getDayProps`
 * highlights, weekly totals via `renderWeekTotal` and a `footer`. With five
 * weekdays the total column grows, as in the design.
 */
export const TimeTracker: Story = {
  name: 'Time tracker',
  render: () => (
    <Stack gap={32}>
      <Labelled title="variant: timeTracker · weekdays: 7">
        <TimeTrackerCalendar weekdays={7} />
      </Labelled>
      <Labelled title="variant: timeTracker · weekdays: 5">
        <TimeTrackerCalendar weekdays={5} />
      </Labelled>
    </Stack>
  ),
};

const DetailsCalendar = ({
  display,
}: {
  display: CalendarProps['eventDetailsDisplay'];
}) => {
  const [events, setEvents] = useState(meetings);
  return (
    <Calendar<Meeting>
      eventDetailsDisplay={display}
      onAddEvent={logAdd}
      toolbar
      events={events}
      renderEventDetails={(event, { close }) => {
        const start = DateTime.fromISO(String(event.start));
        return (
          <CalendarEventDetails
            title={event.title}
            subtitle={start.toFormat('cccc d')}
            fields={[
              { label: 'Date', value: start.toFormat('dd.MM.yyyy') },
              {
                label: 'Time',
                value: event.allDay ? 'All day' : start.toFormat('HH:mm'),
              },
              { label: 'Location', value: event.data?.location },
              { label: 'Organiser', value: event.data?.organiser },
              ...(event.data?.notes
                ? [{ label: 'Notes', value: event.data.notes, fullWidth: true }]
                : []),
            ]}
            onEdit={() => console.log('edit', event)}
            onDelete={() =>
              setEvents((list) => list.filter((e) => e.id !== event.id))
            }
            onClose={close}
          />
        );
      }}
    />
  );
};

/**
 * `renderEventDetails` with `CalendarEventDetails`: click an entry to open
 * its card, next to the entry or centred. It closes on Escape, a click
 * outside or `close()`. Delete removes the entry, which closes its card.
 */
export const EventDetails: Story = {
  name: 'Event details',
  render: () => (
    <Stack gap={32}>
      <Labelled title="eventDetailsDisplay: popover (default)">
        <DetailsCalendar display="popover" />
      </Labelled>
      <Labelled title="eventDetailsDisplay: modal">
        <DetailsCalendar display="modal" />
      </Labelled>
    </Stack>
  ),
};

const CustomEntriesCalendar = () => {
  const [events, setEvents] = useState(regularEvents);
  return (
    <Calendar
      onAddEvent={logAdd}
      events={events}
      onEventClick={(event) => console.log('event', event)}
      onTaskToggle={(task, completed) =>
        setEvents((list) =>
          list.map((item) =>
            item.id === task.id ? { ...item, completed } : item,
          ),
        )
      }
      renderEventActions={(event) => (
        <IconButton
          icon="cross"
          size="small"
          transparent
          aria-label={`Remove ${event.title}`}
          onClick={() =>
            setEvents((list) => list.filter((e) => e.id !== event.id))
          }
        />
      )}
      getEventProps={(event) =>
        event.completed ? { style: { opacity: 0.5 } } : undefined
      }
      renderEvent={(event, { defaultContent }) =>
        String(event.id).startsWith('standup') &&
        DateTime.fromISO(String(event.start)).weekday === 1 ? (
          <div style={{ outline: '1px dashed #9260FC', borderRadius: 6 }}>
            {defaultContent}
          </div>
        ) : undefined
      }
    />
  );
};

/**
 * Escape hatches, one per calendar: custom entries (`renderEventActions`
 * adds a remove button, `getEventProps` fades done tasks, `renderEvent`
 * outlines Monday standups); working hours, resizable hours and the time
 * zone selector in the day view; and a day view filling a 500px container.
 */
export const Customization: Story = {
  render: () => (
    <Stack gap={32}>
      <Labelled title="renderEventActions · getEventProps · renderEvent">
        <CustomEntriesCalendar />
      </Labelled>
      <Labelled title="workingHours · resizableHours · timeZoneSelector (defaultTimeZone: UTC)">
        <Calendar
          view="day"
          toolbar
          resizableHours
          timeZoneSelector
          defaultTimeZone="UTC"
          events={timedDayEvents}
          onAddEvent={logAdd}
          workingHours={{
            mon: { start: 9, end: 18 },
            tue: { start: 9, end: 18 },
            wed: { start: 9, end: 18 },
            thu: { start: 9, end: 18 },
            fri: { start: 9, end: 15 },
          }}
          onHourHeightChange={(height) => console.log('hour height', height)}
          onTimeZoneChange={(zone) => console.log('time zone', zone)}
        />
      </Labelled>
      <Labelled title="style: height 100% of a 500px container (day view)">
        <div style={{ height: 500 }}>
          <Calendar
            view="day"
            onAddEvent={logAdd}
            style={{ height: '100%' }}
            events={dayEvents}
          />
        </div>
      </Labelled>
    </Stack>
  ),
};

const ControlledCalendar = () => {
  const [view, setView] = useState<CalendarView>('month');
  const [date, setDate] = useState<Date>(today.toJSDate());
  const [timeZone, setTimeZone] = useState(localZone);
  const [hourHeight, setHourHeight] = useState(68);
  return (
    <Stack gap={12}>
      <Caption>
        Parent state: {view}, {DateTime.fromJSDate(date).toISODate()},{' '}
        {timeZone}, {hourHeight}px per hour
      </Caption>
      <Calendar
        onAddEvent={logAdd}
        toolbar
        view={view}
        date={date}
        onViewChange={setView}
        onDateChange={setDate}
        timeZoneSelector
        timeZone={timeZone}
        onTimeZoneChange={setTimeZone}
        workingHours={{ start: 8, end: 20 }}
        resizableHours
        hourHeight={hourHeight}
        onHourHeightChange={setHourHeight}
        events={[...regularEvents, ...dayEvents, ...longEvents]}
      />
    </Stack>
  );
};

/**
 * Left alone, the calendar navigates itself: click a day number to open it
 * and the back arrow to return; the toolbar moves between months or days
 * and toggles the view, and `toolbarEnd` holds the app's own buttons.
 * Controlled, the parent owns `view`, `date`, `timeZone` and `hourHeight`
 * and feeds the change handlers back in, e.g. to keep them in the URL.
 */
export const Navigation: Story = {
  render: () => (
    <Stack gap={32}>
      <Labelled title="uncontrolled · toolbar · toolbarEnd">
        <Calendar
          toolbar
          onAddEvent={logAdd}
          events={[...regularEvents, ...dayEvents]}
          toolbarEnd={
            <Button
              variant="primary"
              size="small"
              text="Create"
              onClick={() => console.log('create')}
            />
          }
          onViewChange={(view) => console.log('view', view)}
          onDateChange={(date) => console.log('date', date)}
        />
      </Labelled>
      <Labelled title="controlled: view · date · timeZone · hourHeight">
        <ControlledCalendar />
      </Labelled>
    </Stack>
  ),
};

const LoadingCalendar = () => {
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [range, setRange] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fetchRange = ({ start, end }: CalendarRange) => {
    setRange(
      `${DateTime.fromJSDate(start).toISODate()} – ${DateTime.fromJSDate(
        end,
      ).toISODate()}`,
    );
    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const from = DateTime.fromJSDate(start);
      const days = Math.round(DateTime.fromJSDate(end).diff(from, 'days').days);
      setEvents(
        Array.from({ length: days }, (_, i) => from.plus({ days: i }))
          .filter(isWorkday)
          // Keyed off the date, so every range returns the same event for a
          // given day.
          .map((day) => ({
            id: `fetched-${day.toISODate()}`,
            title: meetingTitles[day.ordinal % meetingTitles.length],
            start: at(day, '10:00'),
            end: at(day, '11:00'),
            color: COLORS[day.ordinal % COLORS.length],
          })),
      );
      setLoading(false);
    }, 1000);
  };

  return (
    <Stack gap={12}>
      <Caption>Fetching: {range}</Caption>
      <Calendar
        onAddEvent={logAdd}
        toolbar
        loading={loading}
        events={events}
        onRangeChange={fetchRange}
      />
    </Stack>
  );
};

/**
 * `onRangeChange` reports the days on show, on mount and on every move, so
 * the app can fetch them; `loading` marks the calendar busy meanwhile. This
 * fakes a 1-second request.
 */
export const LoadingAndRange: Story = {
  name: 'Loading and range',
  render: () => (
    <Labelled title="loading · onRangeChange">
      <LoadingCalendar />
    </Labelled>
  ),
};

const TimeTrackingPage = () => {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <Stack direction="row" gap={24} align="flex-start">
      <div style={{ flex: 1, minWidth: 0 }}>
        <TimeTrackerCalendar weekdays={5} onAddEvent={setDate} />
      </div>
      {date && (
        <Panel
          elevated
          width={360}
          title={`Log time · ${DateTime.fromJSDate(date).toFormat('d LLL yyyy')}`}>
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

/**
 * In a real layout: the PeopleOps time-tracking page, where the add button
 * of a day opens a log-time form for that date.
 */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <Labelled title="Time tracking page: hover a past day and click + to log time">
      <TimeTrackingPage />
    </Labelled>
  ),
};
