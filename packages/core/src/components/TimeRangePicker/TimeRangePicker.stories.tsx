import { ReactNode, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import {
  Matrix,
  Panel,
  PanelGrid,
  PanelRow,
  Stack,
  storyCanvas,
} from '@storybook-layout';

import Button from '@components/Button';
import { DatePicker } from '@components/DatePicker';
import Icon from '@components/Icon';
import Typography from '@components/Typography';
import { SkeletonText } from '@components/Skeleton';
import type { TimeFormat, TimeHourCycle } from '@components/TimePicker/types';

import { TimeRangePicker } from './TimeRangePicker';
import { TimeRangeCompleteValue, TimeRangePickerProps } from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_TIME_RANGE_PICKER_PROPS = [
  'format',
  'hourCycle',
  'size',
  'status',
  'disabled',
  'label',
  'helperText',
  'required',
  'allowOvernight',
  'placeholder',
  'minuteStep',
  'secondStep',
  'minTime',
  'maxTime',
  'showIcon',
  'value',
  'defaultValue',
  'onChange',
];

const FORMATS: TimeFormat[] = ['H', 'HM', 'HMS'];
const SIZES: NonNullable<TimeRangePickerProps['size']>[] = [
  'large',
  'medium',
  'small',
];

/** A field-width column: the picker fills its parent, as in Figma (328px). */
const Field = ({ children }: { children: ReactNode }) => (
  <div style={{ width: '100%', maxWidth: 328 }}>{children}</div>
);

const showValue = (value: TimeRangeCompleteValue | undefined) =>
  value === undefined ? 'undefined' : `["${value[0]}", "${value[1]}"]`;

const meta: Meta<typeof TimeRangePicker> = {
  title: 'Components/TimeRangePicker',
  component: TimeRangePicker,
  excludeStories: ['DOCUMENTED_TIME_RANGE_PICKER_PROPS'],
  decorators: [storyCanvas],
  parameters: {
    controls: { include: DOCUMENTED_TIME_RANGE_PICKER_PROPS },
  },
  args: {
    name: 'timeRange',
    label: 'Label',
    helperText: 'Helper Text',
    format: 'HM',
    hourCycle: 24,
    size: 'large',
    status: 'basic',
    disabled: false,
    required: false,
    allowOvernight: true,
    showIcon: true,
  },
  argTypes: {
    format: { control: 'inline-radio', options: FORMATS },
    hourCycle: { control: 'inline-radio', options: [24, 12] },
    size: { control: 'inline-radio', options: SIZES },
    status: {
      control: 'inline-radio',
      options: ['basic', 'error', 'success'],
    },
    minuteStep: { control: 'number' },
    secondStep: { control: 'number' },
    minTime: { control: 'text' },
    maxTime: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: false },
    defaultValue: { control: 'object' },
    onChange: { action: 'onChange' },
  },
};

export default meta;

type Story = StoryObj<typeof TimeRangePicker>;

export const Default: Story = {
  render: (args) => (
    <Panel width={376}>
      <TimeRangePicker {...args} />
    </Panel>
  ),
};

/**
 * Every `format` on both clocks; the placeholders and the dropdown columns
 * follow them. Then the three field heights.
 */
export const FormatsAndSizes: Story = {
  render: () => (
    <PanelRow>
      {([24, 12] as TimeHourCycle[]).map((hourCycle) => (
        <Panel
          key={hourCycle}
          title={`format × hourCycle ${hourCycle}${hourCycle === 24 ? ' (default)' : ''}`}>
          <Matrix
            rows={FORMATS}
            columns={['empty', 'filled (09:30:00 › 17:45:30)']}
            minColumnWidth={240}
            rowGap={16}
            renderCell={(format, column) => (
              <TimeRangePicker
                name={`${format}-${hourCycle}-${column}`}
                format={format}
                hourCycle={hourCycle}
                defaultValue={
                  column === 'empty' ? undefined : ['09:30:00', '17:45:30']
                }
              />
            )}
          />
        </Panel>
      ))}
      <Panel title="size: large (default, 44px) / medium (40px) / small (36px)">
        <Stack direction="column" gap={16}>
          {SIZES.map((size) => (
            <Field key={size}>
              <TimeRangePicker
                name={`size-${size}`}
                label={size}
                size={size}
                defaultValue={['09:00', '17:00']}
              />
            </Field>
          ))}
        </Stack>
      </Panel>
    </PanelRow>
  ),
};

/** The end icon and the placeholders. */
export const IconsAndPlaceholders: Story = {
  render: () => (
    <PanelGrid minWidth={300}>
      <Panel title="icon: clock (default)">
        <TimeRangePicker name="icon-default" label="Shift" />
      </Panel>
      <Panel title="icon: any node">
        <TimeRangePicker
          name="icon-custom"
          label="Quiet hours"
          icon={<Icon name="setting-clock" size={16} />}
        />
      </Panel>
      <Panel title="showIcon: false">
        <TimeRangePicker name="icon-none" label="Shift" showIcon={false} />
      </Panel>
      <Panel title="placeholder: one string / [start, end]">
        <Stack direction="column" gap={16}>
          <TimeRangePicker
            name="placeholder-one"
            label="Break"
            placeholder="--:--"
          />
          <TimeRangePicker
            name="placeholder-pair"
            label="Break"
            placeholder={['From', 'To']}
          />
        </Stack>
      </Panel>
    </PanelGrid>
  ),
};

/**
 * How the end relates to the start, plus the step and range props shared by
 * both sides. Open the end side to see which cells are disabled.
 */
export const RangeRules: Story = {
  render: () => (
    <PanelGrid minWidth={300}>
      <Panel title="allowOvernight: true (default)">
        <TimeRangePicker
          name="overnight"
          label="Night shift"
          defaultValue={['22:00', '06:00']}
          helperText="22:00 › 06:00 crosses midnight"
        />
      </Panel>
      <Panel title="allowOvernight: false">
        <TimeRangePicker
          name="same-day"
          label="Meeting"
          allowOvernight={false}
          defaultValue={['10:00', '11:30']}
          helperText="End hours before 10:00 are disabled"
        />
      </Panel>
      <Panel title="minuteStep: 15">
        <TimeRangePicker
          name="step-15"
          label="Booking"
          minuteStep={15}
          defaultValue={['09:15', '10:45']}
        />
      </Panel>
      <Panel title="minTime 08:00 / maxTime 20:00">
        <TimeRangePicker
          name="bounds"
          label="Opening hours"
          minTime="08:00"
          maxTime="20:00"
          minuteStep={30}
          helperText="Outside 08:00–20:00 is disabled on both sides"
        />
      </Panel>
    </PanelGrid>
  ),
};

/** Validation looks, disabled and required. */
export const States: Story = {
  render: () => (
    <PanelGrid minWidth={300}>
      <Panel title="status: basic (default)">
        <TimeRangePicker
          name="basic"
          label="Label"
          helperText="Helper Text"
          defaultValue={['09:00', '17:00']}
        />
      </Panel>
      <Panel title="status: error">
        <TimeRangePicker
          name="error"
          label="Label"
          status="error"
          helperText="Shift is longer than 12 hours"
          defaultValue={['06:00', '21:00']}
        />
      </Panel>
      <Panel title="status: success">
        <TimeRangePicker
          name="success"
          label="Label"
          status="success"
          helperText="Room is free"
          defaultValue={['09:00', '10:00']}
        />
      </Panel>
      <Panel title="disabled (empty / filled)">
        <Stack direction="column" gap={16}>
          <TimeRangePicker name="disabled-empty" label="Label" disabled />
          <TimeRangePicker
            name="disabled-filled"
            label="Label"
            disabled
            defaultValue={['09:00', '17:00']}
          />
        </Stack>
      </Panel>
      <Panel title="required">
        <TimeRangePicker name="required" label="Working hours" required />
      </Panel>
    </PanelGrid>
  ),
};

const ControlledExample = () => {
  const [range, setRange] = useState<TimeRangeCompleteValue | undefined>([
    '09:00',
    '17:30',
  ]);
  return (
    <Stack direction="column" gap={12}>
      <TimeRangePicker
        name="controlled"
        label="Working hours"
        hourCycle={12}
        value={range}
        onChange={setRange}
      />
      <Typography variant="body1">
        value: <code>{showValue(range)}</code>
      </Typography>
      <Stack direction="row" gap={8}>
        <Button
          size="small"
          variant="secondary"
          onClick={() => setRange(['08:00', '16:00'])}>
          Set 08:00 › 16:00
        </Button>
        <Button
          size="small"
          variant="tertiary"
          onClick={() => setRange(undefined)}>
          Clear
        </Button>
      </Stack>
    </Stack>
  );
};

const BookingForm = () => {
  const methods = useForm<{
    date: string;
    time: TimeRangeCompleteValue | undefined;
  }>({ defaultValues: { date: '', time: undefined } });
  return (
    <FormProvider {...methods}>
      <Stack direction="column" gap={16}>
        <Typography variant="h5">Book a meeting room</Typography>
        <DatePicker name="date" label="Date" />
        <Controller
          name="time"
          control={methods.control}
          rules={{ required: 'Pick a start and an end' }}
          render={({ field, fieldState }) => (
            <TimeRangePicker
              {...field}
              label="Time"
              allowOvernight={false}
              minTime="08:00"
              maxTime="20:00"
              minuteStep={15}
              status={fieldState.error ? 'error' : 'basic'}
              helperText={fieldState.error?.message}
            />
          )}
        />
        <Button
          size="medium"
          variant="primary"
          onClick={methods.handleSubmit(() => undefined)}>
          Book
        </Button>
      </Stack>
    </FormProvider>
  );
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const WorkingHours = () => (
  <Stack direction="column" gap={8}>
    <Typography variant="h5">Working hours</Typography>
    {DAYS.map((day) => (
      <Stack key={day} direction="row" gap={12} align="center">
        <span style={{ width: 96, flexShrink: 0, fontSize: 14 }}>{day}</span>
        <div style={{ flex: 1 }}>
          <TimeRangePicker
            name={day}
            size="small"
            hourCycle={12}
            minuteStep={30}
            defaultValue={['09:00', '17:30']}
          />
        </div>
      </Stack>
    ))}
  </Stack>
);

/** TimeRangePicker in real layouts. */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <PanelRow>
      <Panel title="Controlled, with reset" width={360}>
        <ControlledExample />
      </Panel>
      <Panel
        title="Form: DatePicker + TimeRangePicker via Controller"
        width={420}>
        <BookingForm />
      </Panel>
      <Panel title="Settings: a weekly schedule" width={520}>
        <WorkingHours />
        <div style={{ marginTop: 16 }}>
          <SkeletonText lines={2} />
        </div>
      </Panel>
    </PanelRow>
  ),
};
