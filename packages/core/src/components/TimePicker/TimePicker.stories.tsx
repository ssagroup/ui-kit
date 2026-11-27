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

import { TimePicker } from './TimePicker';
import { TimeFormat, TimeHourCycle, TimePickerProps } from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_TIME_PICKER_PROPS = [
  'format',
  'hourCycle',
  'size',
  'status',
  'disabled',
  'label',
  'helperText',
  'required',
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
const SIZES: NonNullable<TimePickerProps['size']>[] = [
  'large',
  'medium',
  'small',
];

/** A field-width column: the picker fills its parent, as in Figma (328px). */
const Field = ({ children }: { children: ReactNode }) => (
  <div style={{ width: '100%', maxWidth: 328 }}>{children}</div>
);

const meta: Meta<typeof TimePicker> = {
  title: 'Components/TimePicker',
  component: TimePicker,
  excludeStories: ['DOCUMENTED_TIME_PICKER_PROPS'],
  decorators: [storyCanvas],
  parameters: {
    controls: { include: DOCUMENTED_TIME_PICKER_PROPS },
  },
  args: {
    name: 'time',
    label: 'Label',
    helperText: 'Helper Text',
    format: 'HM',
    hourCycle: 24,
    size: 'large',
    status: 'basic',
    disabled: false,
    required: false,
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
    defaultValue: { control: 'text' },
    onChange: { action: 'onChange' },
  },
};

export default meta;

type Story = StoryObj<typeof TimePicker>;

export const Default: Story = {
  render: (args) => (
    <Panel width={376}>
      <TimePicker {...args} />
    </Panel>
  ),
};

/**
 * Every `format` on both clocks; the placeholder and the dropdown columns
 * follow them. Then the three field heights.
 */
export const FormatsAndSizes: Story = {
  render: () => (
    <PanelRow>
      <Panel title="format × hourCycle (empty, then 14:30:15)">
        <Matrix
          rows={FORMATS}
          columns={['24 (default)', '12', '24, filled', '12, filled']}
          minColumnWidth={180}
          rowGap={16}
          renderCell={(format, column) => {
            const hourCycle: TimeHourCycle = column.startsWith('12') ? 12 : 24;
            return (
              <TimePicker
                name={`${format}-${column}`}
                format={format}
                hourCycle={hourCycle}
                defaultValue={
                  column.includes('filled') ? '14:30:15' : undefined
                }
              />
            );
          }}
        />
      </Panel>
      <Panel title="size: large (default, 44px) / medium (40px) / small (36px)">
        <Stack direction="column" gap={16}>
          {SIZES.map((size) => (
            <Field key={size}>
              <TimePicker
                name={`size-${size}`}
                label={size}
                size={size}
                defaultValue="09:00"
              />
            </Field>
          ))}
        </Stack>
      </Panel>
    </PanelRow>
  ),
};

/** The end icon: the default clock, any node, or none. */
export const Icons: Story = {
  render: () => (
    <PanelGrid minWidth={280}>
      <Panel title="icon: clock (default)">
        <TimePicker name="icon-default" label="Start" />
      </Panel>
      <Panel title="icon: any node">
        <TimePicker
          name="icon-custom"
          label="Reminder"
          icon={<Icon name="setting-clock" size={16} />}
        />
      </Panel>
      <Panel title="showIcon: false">
        <TimePicker name="icon-none" label="Start" showIcon={false} />
      </Panel>
      <Panel title="placeholder: custom">
        <TimePicker
          name="placeholder"
          label="Start"
          placeholder="Pick a time"
        />
      </Panel>
    </PanelGrid>
  ),
};

/**
 * Step and range props: what the dropdown lists and what can be picked or
 * typed. Open each picker to see the columns.
 */
export const StepsAndRange: Story = {
  render: () => (
    <PanelGrid minWidth={280}>
      <Panel title="minuteStep: 1 (default)">
        <TimePicker name="step-1" label="Any minute" defaultValue="10:07" />
      </Panel>
      <Panel title="minuteStep: 15 (value 10:07 highlights 00)">
        <TimePicker
          name="step-15"
          label="Quarter hours"
          minuteStep={15}
          defaultValue="10:07"
        />
      </Panel>
      <Panel title="secondStep: 10">
        <TimePicker
          name="step-sec"
          label="Lap time"
          format="HMS"
          secondStep={10}
          defaultValue="00:01:30"
        />
      </Panel>
      <Panel title="minTime 09:00 / maxTime 17:30">
        <TimePicker
          name="range"
          label="Working hours"
          minTime="09:00"
          maxTime="17:30"
          minuteStep={30}
          helperText="Outside 09:00–17:30 is disabled"
        />
      </Panel>
    </PanelGrid>
  ),
};

/** Validation looks, disabled and required. */
export const States: Story = {
  render: () => (
    <PanelGrid minWidth={280}>
      <Panel title="status: basic (default)">
        <TimePicker
          name="basic"
          label="Label"
          helperText="Helper Text"
          defaultValue="10:30"
        />
      </Panel>
      <Panel title="status: error">
        <TimePicker
          name="error"
          label="Label"
          status="error"
          helperText="Pick a time after the start"
          defaultValue="10:30"
        />
      </Panel>
      <Panel title="status: success">
        <TimePicker
          name="success"
          label="Label"
          status="success"
          helperText="Slot is free"
          defaultValue="10:30"
        />
      </Panel>
      <Panel title="disabled (empty / filled)">
        <Stack direction="column" gap={16}>
          <TimePicker name="disabled-empty" label="Label" disabled />
          <TimePicker
            name="disabled-filled"
            label="Label"
            disabled
            defaultValue="10:30"
          />
        </Stack>
      </Panel>
      <Panel title="required">
        <TimePicker name="required" label="Start time" required />
      </Panel>
    </PanelGrid>
  ),
};

const ControlledExample = () => {
  const [time, setTime] = useState<string | undefined>('08:30');
  return (
    <Stack direction="column" gap={12}>
      <TimePicker
        name="controlled"
        label="Alarm"
        hourCycle={12}
        value={time}
        onChange={setTime}
      />
      <Typography variant="body1">
        value: <code>{time === undefined ? 'undefined' : `"${time}"`}</code>
      </Typography>
      <Stack direction="row" gap={8}>
        <Button
          size="small"
          variant="secondary"
          onClick={() => setTime('07:00')}>
          Set 07:00
        </Button>
        <Button
          size="small"
          variant="tertiary"
          onClick={() => setTime(undefined)}>
          Clear
        </Button>
      </Stack>
    </Stack>
  );
};

const BookingForm = () => {
  const methods = useForm({ defaultValues: { date: '', from: '', to: '' } });
  const from = methods.watch('from');
  return (
    <FormProvider {...methods}>
      <Stack direction="column" gap={16}>
        <Typography variant="h5">Book a meeting room</Typography>
        <DatePicker name="date" label="Date" />
        <Stack direction="row" gap={16}>
          <div style={{ flex: 1 }}>
            <Controller
              name="from"
              control={methods.control}
              rules={{ required: 'Pick a start time' }}
              render={({ field, fieldState }) => (
                <TimePicker
                  {...field}
                  value={field.value || undefined}
                  label="From"
                  minTime="08:00"
                  maxTime="20:00"
                  minuteStep={15}
                  status={fieldState.error ? 'error' : 'basic'}
                  helperText={fieldState.error?.message}
                />
              )}
            />
          </div>
          <div style={{ flex: 1 }}>
            <Controller
              name="to"
              control={methods.control}
              render={({ field }) => (
                <TimePicker
                  {...field}
                  value={field.value || undefined}
                  label="To"
                  minTime={from || '08:00'}
                  maxTime="20:00"
                  minuteStep={15}
                />
              )}
            />
          </div>
        </Stack>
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
        <TimePicker
          name={`${day}-from`}
          size="small"
          hourCycle={12}
          minuteStep={30}
          defaultValue="09:00"
        />
        <span>–</span>
        <TimePicker
          name={`${day}-to`}
          size="small"
          hourCycle={12}
          minuteStep={30}
          defaultValue="17:30"
        />
      </Stack>
    ))}
  </Stack>
);

/** TimePicker in real layouts. */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <PanelRow>
      <Panel title="Controlled, with reset" width={360}>
        <ControlledExample />
      </Panel>
      <Panel title="Form: DatePicker + TimePicker via Controller" width={420}>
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
