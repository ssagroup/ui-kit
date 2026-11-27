import { ReactNode, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { Controller, useForm } from 'react-hook-form';
import {
  Panel,
  PanelGrid,
  PanelRow,
  Stack,
  storyCanvas,
} from '@storybook-layout';

import Button from '@components/Button';
import Icon from '@components/Icon';
import Typography from '@components/Typography';
import { SkeletonText } from '@components/Skeleton';

import { DurationField } from './DurationField';
import { DurationFieldProps } from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_DURATION_FIELD_PROPS = [
  'size',
  'status',
  'disabled',
  'label',
  'helperText',
  'required',
  'placeholder',
  'allowDecimal',
  'allowNegative',
  'showDropdown',
  'min',
  'max',
  'minuteStep',
  'showIcon',
  'value',
  'defaultValue',
  'onChange',
];

const SIZES: NonNullable<DurationFieldProps['size']>[] = [
  'large',
  'medium',
  'small',
];

/** A field-width column: the field fills its parent (328px, as TimePicker). */
const Field = ({ children }: { children: ReactNode }) => (
  <div style={{ width: '100%', maxWidth: 328 }}>{children}</div>
);

/** Shows what the field emitted, so `null` vs `undefined` is visible. */
const ValueReadout = ({ value }: { value: number | null | undefined }) => (
  <Typography variant="body1">
    value: <code>{String(value)}</code>
    {typeof value === 'number' ? ' minutes' : ''}
  </Typography>
);

const meta: Meta<typeof DurationField> = {
  title: 'Components/DurationField',
  component: DurationField,
  excludeStories: ['DOCUMENTED_DURATION_FIELD_PROPS'],
  decorators: [storyCanvas],
  parameters: {
    controls: { include: DOCUMENTED_DURATION_FIELD_PROPS },
  },
  args: {
    name: 'duration',
    label: 'Label',
    helperText: 'Helper Text',
    size: 'large',
    status: 'basic',
    disabled: false,
    required: false,
    allowDecimal: true,
    allowNegative: false,
    showDropdown: false,
    showIcon: true,
  },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    status: {
      control: 'inline-radio',
      options: ['basic', 'error', 'success'],
    },
    min: { control: 'number' },
    max: { control: 'number' },
    minuteStep: { control: 'number' },
    placeholder: { control: 'text' },
    value: { control: false },
    defaultValue: { control: 'number' },
    onChange: { action: 'onChange' },
  },
};

export default meta;

type Story = StoryObj<typeof DurationField>;

export const Default: Story = {
  render: (args) => (
    <Panel width={376}>
      <DurationField {...args} />
    </Panel>
  ),
};

/** The three field heights. */
export const Sizes: Story = {
  render: () => (
    <Panel title="size: large (default, 44px) / medium (40px) / small (36px)">
      <Stack direction="column" gap={16}>
        {SIZES.map((size) => (
          <Field key={size}>
            <DurationField
              name={`size-${size}`}
              label={size}
              size={size}
              defaultValue={510}
            />
          </Field>
        ))}
      </Stack>
    </Panel>
  ),
};

const TypingProbe = (props: Partial<DurationFieldProps>) => {
  const [value, setValue] = useState<number | null | undefined>(
    props.defaultValue,
  );
  return (
    <Stack direction="column" gap={8}>
      <DurationField
        name="probe"
        {...props}
        defaultValue={undefined}
        value={value}
        onChange={setValue}
      />
      <ValueReadout value={value} />
    </Stack>
  );
};

/**
 * What can be typed. Type into each field and blur it: a duration is tidied
 * to `H:MM`; anything else stays as typed and emits `null`.
 */
export const Typing: Story = {
  render: () => (
    <PanelGrid minWidth={280}>
      <Panel title="H:MM, hours not capped (120:30)">
        <TypingProbe label="Total" defaultValue={7230} />
      </Panel>
      <Panel title="allowDecimal: true (default) — try 3.5 or 3,5">
        <TypingProbe label="Hours" />
      </Panel>
      <Panel title="allowDecimal: false — 3.5 emits null">
        <TypingProbe label="Hours" allowDecimal={false} />
      </Panel>
      <Panel title="allowNegative: true (-1:15)">
        <TypingProbe label="Balance" allowNegative defaultValue={-75} />
      </Panel>
    </PanelGrid>
  ),
};

/** The end icon: the default stopwatch, any node, or none; and the placeholder. */
export const Icons: Story = {
  render: () => (
    <PanelGrid minWidth={280}>
      <Panel title="icon: time-tracking (default)">
        <DurationField name="icon-default" label="Hours" />
      </Panel>
      <Panel title="icon: any node">
        <DurationField
          name="icon-custom"
          label="Overtime"
          icon={<Icon name="overtime" size={16} />}
        />
      </Panel>
      <Panel title="showIcon: false">
        <DurationField name="icon-none" label="Hours" showIcon={false} />
      </Panel>
      <Panel title="placeholder: custom">
        <DurationField
          name="placeholder"
          label="Hours"
          placeholder="e.g. 7:30 or 7.5"
        />
      </Panel>
    </PanelGrid>
  ),
};

/**
 * The opt-in dropdown: hour and minute columns between `min` and `max`.
 * Open each field to see the columns.
 */
export const Dropdown: Story = {
  render: () => (
    <PanelGrid minWidth={280}>
      <Panel title="showDropdown: false (default)">
        <DurationField name="dd-off" label="Hours" defaultValue={90} />
      </Panel>
      <Panel title="showDropdown, max 24:00 (default)">
        <DurationField
          name="dd-on"
          label="Hours"
          showDropdown
          defaultValue={90}
        />
      </Panel>
      <Panel title="max 8:00, minuteStep 15">
        <DurationField
          name="dd-8h"
          label="Logged"
          showDropdown
          max={8 * 60}
          minuteStep={15}
          helperText="Up to a working day"
        />
      </Panel>
      <Panel title="min 0:30 / max 4:00">
        <DurationField
          name="dd-range"
          label="Break"
          showDropdown
          min={30}
          max={4 * 60}
          minuteStep={5}
          helperText="Below 0:30 is disabled"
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
        <DurationField
          name="basic"
          label="Label"
          helperText="Helper Text"
          defaultValue={450}
        />
      </Panel>
      <Panel title="status: error">
        <DurationField
          name="error"
          label="Label"
          status="error"
          helperText="No more than 24:00 a day"
          defaultValue={1530}
        />
      </Panel>
      <Panel title="status: success">
        <DurationField
          name="success"
          label="Label"
          status="success"
          helperText="Within the daily limit"
          defaultValue={450}
        />
      </Panel>
      <Panel title="disabled (empty / filled)">
        <Stack direction="column" gap={16}>
          <DurationField name="disabled-empty" label="Label" disabled />
          <DurationField
            name="disabled-filled"
            label="Label"
            disabled
            defaultValue={450}
          />
        </Stack>
      </Panel>
      <Panel title="required">
        <DurationField name="required" label="Hours" required />
      </Panel>
    </PanelGrid>
  ),
};

const ControlledExample = () => {
  const [minutes, setMinutes] = useState<number | null | undefined>(480);
  return (
    <Stack direction="column" gap={12}>
      <DurationField
        name="controlled"
        label="Hours"
        value={minutes}
        onChange={setMinutes}
      />
      <ValueReadout value={minutes} />
      <Stack direction="row" gap={8}>
        <Button
          size="small"
          variant="secondary"
          onClick={() => setMinutes(450)}>
          Set 7:30
        </Button>
        <Button
          size="small"
          variant="tertiary"
          onClick={() => setMinutes(undefined)}>
          Clear
        </Button>
      </Stack>
    </Stack>
  );
};

const DAY_MINUTES = 24 * 60;

const TimeLogForm = () => {
  const { control, handleSubmit } = useForm<{
    minutes: number | null | undefined;
  }>({ defaultValues: { minutes: undefined } });
  return (
    <Stack direction="column" gap={16}>
      <Typography variant="h5">Log time</Typography>
      <SkeletonText lines={1} />
      <Controller
        name="minutes"
        control={control}
        rules={{
          validate: (value) => {
            if (value === undefined) return 'Enter the hours';
            if (value === null) return 'Use 2:30 or 2.5';
            if (value <= 0) return 'Must be more than 0:00';
            return value <= DAY_MINUTES || 'No more than 24:00 a day';
          },
        }}
        render={({ field, fieldState }) => (
          <DurationField
            {...field}
            label="Hours"
            required
            showDropdown
            minuteStep={15}
            status={fieldState.error ? 'error' : 'basic'}
            helperText={fieldState.error?.message}
          />
        )}
      />
      <Button
        size="medium"
        variant="primary"
        onClick={handleSubmit(() => undefined)}>
        Save
      </Button>
    </Stack>
  );
};

const BalanceEditor = () => {
  const [start, setStart] = useState<number | null | undefined>(-135);
  const [end, setEnd] = useState<number | null | undefined>(7230);
  return (
    <Stack direction="column" gap={16}>
      <Typography variant="h5">Edit balance</Typography>
      <Stack direction="row" gap={16}>
        <div style={{ flex: 1 }}>
          <DurationField
            name="balance-start"
            label="Balance start"
            allowNegative
            value={start}
            onChange={setStart}
            status={start === null ? 'error' : 'basic'}
            helperText={start === null ? 'Use -2:15 or -2.25' : undefined}
          />
        </div>
        <div style={{ flex: 1 }}>
          <DurationField
            name="balance-end"
            label="Balance end"
            allowNegative
            value={end}
            onChange={setEnd}
            status={end === null ? 'error' : 'basic'}
            helperText={end === null ? 'Use -2:15 or -2.25' : undefined}
          />
        </div>
      </Stack>
    </Stack>
  );
};

/** DurationField in real layouts. */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <PanelRow>
      <Panel title="Controlled, with reset" width={360}>
        <ControlledExample />
      </Panel>
      <Panel
        title="Modal form: app-side validation via Controller"
        width={400}
        elevated>
        <TimeLogForm />
      </Panel>
      <Panel title="Balances: negative and past 24 hours" width={480}>
        <BalanceEditor />
      </Panel>
    </PanelRow>
  ),
};
