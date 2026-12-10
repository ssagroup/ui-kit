import { Fragment, useEffect, useRef, useState } from 'react';
import {
  FieldError,
  FieldValues,
  FormProvider,
  useForm,
} from 'react-hook-form';
import { useTheme } from '@emotion/react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import {
  Caption,
  Panel,
  PanelGrid,
  PanelRow,
  Stack,
  storyCanvas,
} from '@storybook-layout';

import Avatar, { AvatarSizes } from '@components/Avatar';
import Button from '@components/Button';
import Icon from '@components/Icon';
import { IconProps } from '@components/Icon/types';
import {
  SkeletonForm,
  SkeletonGroup,
  SkeletonListItem,
  SkeletonText,
} from '@components/Skeleton';
import { getStorybookAvatar } from '@storybook-assets/avatars';

import { Typeahead } from '.';
import { TypeaheadProps, TypeaheadValue } from './types';
import { highlightInputMatch } from './utils';
import {
  TypeaheadItemIcon,
  TypeaheadOption,
  TypeaheadOptionGroup,
} from './components';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_TYPEAHEAD_PROPS = [
  'isMultiple',
  'singleLine',
  'label',
  'placeholder',
  'helperText',
  'required',
  'width',
  'disabled',
  'success',
  'filterOptions',
  'autoSelect',
  'allowCustomValues',
  'searchByGroup',
  'chipColors',
];

// ─── Data ─────────────────────────────────────────────────────────────────────

const items = [
  { id: 1, value: 'First' },
  { id: 2, value: 'Second' },
  { id: 3, value: 'Third' },
  { id: 4, label: 'Fourth', value: 4 },
  { id: 5, value: 'Fifth' },
  { id: 6, value: 'Sixth' },
];

const iconItems = [
  { id: 1, label: 'Settings', iconName: 'cogwheel' },
  { id: 2, label: 'Information', iconName: 'information' },
  { id: 3, label: 'Notifications', iconName: 'notification' },
  { id: 4, label: 'Roles', iconName: 'roles' },
  { id: 5, label: 'Preferences', iconName: 'settings' },
  { id: 6, label: 'Profile', iconName: 'user' },
] as const;

const managers = [
  { id: '1', name: 'John Doe', avatar: getStorybookAvatar(0) },
  { id: '2', name: 'Jane Smith', avatar: getStorybookAvatar(1) },
  { id: '3', name: 'Bob Johnson', avatar: getStorybookAvatar(2) },
  { id: '4', name: 'Alice Williams', avatar: getStorybookAvatar(3) },
] as const;

const certifications = [
  'Adobe Certified Expert - Adobe Commerce Developer',
  'Adobe Certified Professional - Adobe Commerce Business Practitioner',
  'Adobe Certified Professional - Adobe Commerce Developer',
  'Android Certified Application Developer',
  'AWS Certified Solutions Architect',
  'Google Cloud Professional Data Engineer',
];

const groupedItems = [
  {
    label: 'Fruits',
    items: [
      { value: 'apple', label: 'Apple' },
      { value: 'banana', label: 'Banana' },
      { value: 'cherry', label: 'Cherry' },
    ],
  },
  {
    label: 'Vegetables',
    items: [
      { value: 'carrot', label: 'Carrot' },
      { value: 'potato', label: 'Potato' },
      { value: 'onion', label: 'Onion', disabled: true },
    ],
  },
];

const skillGroups = [
  { label: 'Frontend', items: ['React', 'TypeScript', 'CSS'] },
  { label: 'Backend', items: ['Node.js', 'Go', 'PostgreSQL'] },
];

const countries = ['Germany', 'Poland', 'Ukraine', 'United Kingdom'];

const tags = [
  'Design',
  'Frontend',
  'Backend',
  'QA',
  'DevOps',
  'Data',
  'Mobile',
];

const ticketStatuses = [
  { value: 'open', label: 'Open', color: 'primary' },
  { value: 'in-progress', label: 'In progress', color: 'warning' },
  { value: 'blocked', label: 'Blocked', color: 'error' },
  { value: 'done', label: 'Done', color: 'success' },
];

const requiredError: FieldError = {
  type: 'required',
  message: 'Required field',
};

const highlight: TypeaheadProps['renderOption'] = ({ label, input }) =>
  highlightInputMatch(label, input);

/** The plain `items` list as options. */
const itemOptions = (list: typeof items = items) =>
  list.map(({ label, value, id }) => (
    <TypeaheadOption key={id} value={id} label={label || value}>
      {label || value}
    </TypeaheadOption>
  ));

const iconOptions = (color?: string) =>
  iconItems.map(({ id, label, iconName }) => (
    <TypeaheadOption key={id} value={id} label={label}>
      <TypeaheadItemIcon name={iconName} size={18} color={color} />
      {label}
    </TypeaheadOption>
  ));

type RenderOptionData = Parameters<
  NonNullable<TypeaheadProps['renderOption']>
>[0];

/** The matching icon in front of the highlighted label. */
const iconOptionLabel = (
  { label, input, value }: RenderOptionData,
  color?: string,
) => (
  <Fragment>
    <TypeaheadItemIcon
      name={
        (iconItems.find((item) => item.id === Number(value))?.iconName ??
          'user') as IconProps['name']
      }
      size={18}
      color={color}
    />
    {highlightInputMatch(label, input)}
  </Fragment>
);

const managerOptions = () =>
  managers.map(({ id, name, avatar }) => (
    <TypeaheadOption
      key={id}
      value={id}
      label={name}
      avatar={<Avatar size={AvatarSizes.small} image={avatar} />}>
      {name}
    </TypeaheadOption>
  ));

const certificationOptions = () =>
  certifications.map((name) => (
    <TypeaheadOption key={name} value={name} label={name}>
      {name}
    </TypeaheadOption>
  ));

const groupOptions = (iconTitle = false) =>
  groupedItems.map((group) => (
    <TypeaheadOptionGroup
      key={group.label}
      label={
        iconTitle && group.label === 'Vegetables' ? (
          <span
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Icon name="star" size={12} /> {group.label}
          </span>
        ) : (
          group.label
        )
      }
      textValue={group.label}>
      {group.items.map((item) => (
        <TypeaheadOption
          key={item.value}
          value={item.value}
          label={item.label}
          disabled={item.disabled}>
          {item.label}
        </TypeaheadOption>
      ))}
    </TypeaheadOptionGroup>
  ));

/** Shows the current field value under an example. */
const ValueReadout = ({ value }: { value: unknown }) => (
  <Caption style={{ marginTop: 12, textTransform: 'none' }}>
    Value: {JSON.stringify(value ?? null)}
  </Caption>
);

// ─── Meta ─────────────────────────────────────────────────────────────────────

const meta: Meta<typeof Typeahead> = {
  title: 'Components/Typeahead',
  component: Typeahead,
  excludeStories: ['DOCUMENTED_TYPEAHEAD_PROPS'],
  decorators: [storyCanvas],
  parameters: {
    controls: { include: DOCUMENTED_TYPEAHEAD_PROPS },
    docs: { source: { type: 'code' } },
  },
  args: {
    isMultiple: false,
    singleLine: false,
    label: 'Label',
    placeholder: 'Select something',
    helperText: 'Helper text',
    required: false,
    width: 300,
    disabled: false,
    success: false,
    filterOptions: true,
    autoSelect: true,
    allowCustomValues: false,
    searchByGroup: false,
    chipColors: undefined,
  },
  argTypes: {
    isMultiple: { control: 'boolean' },
    singleLine: { control: 'boolean' },
    label: { control: 'text' },
    placeholder: { control: 'text' },
    helperText: { control: 'text' },
    required: { control: 'boolean' },
    width: { control: 'text' },
    disabled: { control: 'boolean' },
    success: { control: 'boolean' },
    filterOptions: { control: 'boolean' },
    autoSelect: { control: 'boolean' },
    allowCustomValues: { control: 'boolean' },
    searchByGroup: { control: 'boolean' },
    chipColors: {
      control: 'select',
      options: [undefined, 'auto'],
      description:
        "Chip colours in multiple mode: 'auto', a list of colours or a function.",
    },
  },
};

export default meta;

type Story = StoryObj<typeof Typeahead>;

// ─── Default ──────────────────────────────────────────────────────────────────

export const Default: Story = {
  render: (args) => (
    <Panel width="fit-content" style={{ minHeight: 320 }}>
      <Typeahead
        // Switching between single and multiple remounts, so the default
        // value is read again in the new shape.
        key={String(args.isMultiple)}
        {...args}
        name="typeahead-default"
        defaultValue={args.isMultiple ? [3, 2] : [3]}
        renderOption={highlight}>
        {itemOptions()}
      </Typeahead>
    </Panel>
  ),
};

// ─── Selection modes ──────────────────────────────────────────────────────────

/**
 * One value, several values as chips, and several values kept on one line with
 * a `+N` counter. Drag the corner of the dashed box to resize the single-line
 * field.
 */
export const SelectionModes: Story = {
  render: () => (
    <PanelRow>
      <Panel title="single (default)">
        <Typeahead
          name="mode-single"
          label="Label"
          defaultValue={[3]}
          renderOption={highlight}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="isMultiple">
        <Typeahead
          name="mode-multiple"
          label="Label"
          isMultiple
          defaultValue={[3, 2, 5]}
          renderOption={highlight}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="isMultiple + singleLine" width={480}>
        <div
          style={{
            resize: 'horizontal',
            overflow: 'hidden',
            width: 400,
            minWidth: 160,
            maxWidth: '100%',
            padding: 4,
            border: '1px dashed #ccc',
          }}>
          <Typeahead
            name="mode-single-line"
            label="Certifications"
            isMultiple
            singleLine
            width="100%"
            defaultValue={certifications.slice(0, 4)}
            renderOption={highlight}>
            {certificationOptions()}
          </Typeahead>
        </div>
      </Panel>
    </PanelRow>
  ),
};

// ─── Option content ───────────────────────────────────────────────────────────

/**
 * What an option can show: text with the typed match highlighted, an icon, an
 * avatar, or nothing when there are no options.
 */
export const OptionContent: Story = {
  render: () => (
    <PanelRow>
      <Panel title="text, match highlighted (renderOption)">
        <Typeahead
          name="content-text"
          label="Label"
          helperText="Type “th” to see the match in bold"
          renderOption={highlight}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="icons + startIcon">
        <Typeahead
          name="content-icons"
          label="Section"
          isMultiple
          width={400}
          defaultValue={[3, 2]}
          startIcon={<Icon name="user" size={16} />}
          renderOption={(data) => iconOptionLabel(data)}>
          {iconOptions()}
        </Typeahead>
      </Panel>
      <Panel title="avatar">
        <Typeahead
          name="content-avatars"
          label="Managers"
          placeholder="Select managers..."
          isMultiple
          width={400}
          defaultValue={['1', '3']}
          renderOption={highlight}>
          {managerOptions()}
        </Typeahead>
      </Panel>
      <Panel title="no options">
        <Typeahead
          name="content-empty"
          label="Label"
          isMultiple
          helperText="Open it to see the empty message">
          {null}
        </Typeahead>
      </Panel>
    </PanelRow>
  ),
};

// ─── Groups ───────────────────────────────────────────────────────────────────

/**
 * `TypeaheadOptionGroup` shows options under a title. Typing filters inside
 * each group and hides a group with no match. With `searchByGroup`, a matching
 * title shows its whole group; a title that is not plain text is matched
 * through its `textValue`.
 */
export const Groups: Story = {
  render: () => (
    <PanelRow>
      <Panel title="groups">
        <Typeahead
          name="groups"
          label="Ingredients"
          placeholder="Search ingredients"
          helperText="Try typing “o”"
          isMultiple
          defaultValue={['banana']}>
          {groupOptions()}
        </Typeahead>
      </Panel>
      <Panel title="searchByGroup">
        <Typeahead
          name="groups-search"
          label="Ingredients"
          placeholder="Search ingredients"
          helperText="Try typing “veg”"
          isMultiple
          searchByGroup>
          {groupOptions(true)}
        </Typeahead>
      </Panel>
    </PanelRow>
  ),
};

// ─── Chip colours ─────────────────────────────────────────────────────────────

/**
 * Coloured chips in multiple mode. `'auto'` and a palette pick a colour by
 * hashing the value, so a value keeps its colour; an option's own `color`
 * carries meaning and wins over both.
 */
export const ChipColors: Story = {
  render: () => (
    <PanelRow>
      <Panel title="chipColors='auto'">
        <Typeahead
          name="chips-auto"
          label="Teams"
          isMultiple
          chipColors="auto"
          defaultValue={tags.slice(0, 5)}>
          {tags.map((tag) => (
            <TypeaheadOption key={tag} value={tag} label={tag}>
              {tag}
            </TypeaheadOption>
          ))}
        </Typeahead>
      </Panel>
      <Panel title="chipColors={palette}">
        <Typeahead
          name="chips-palette"
          label="Teams"
          isMultiple
          chipColors={['purple', '#41bbbb', 'pink']}
          defaultValue={tags.slice(0, 5)}>
          {tags.map((tag) => (
            <TypeaheadOption key={tag} value={tag} label={tag}>
              {tag}
            </TypeaheadOption>
          ))}
        </Typeahead>
      </Panel>
      <Panel title="TypeaheadOption color">
        <Typeahead
          name="chips-option-color"
          label="Statuses"
          isMultiple
          defaultValue={['open', 'blocked', 'done']}>
          {ticketStatuses.map(({ value, label, color }) => (
            <TypeaheadOption
              key={value}
              value={value}
              label={label}
              color={color}>
              {label}
            </TypeaheadOption>
          ))}
        </Typeahead>
      </Panel>
      <Panel title="disabled">
        <Typeahead
          name="chips-disabled"
          label="Teams"
          isMultiple
          disabled
          chipColors="auto"
          defaultValue={tags.slice(0, 3)}>
          {tags.map((tag) => (
            <TypeaheadOption key={tag} value={tag} label={tag}>
              {tag}
            </TypeaheadOption>
          ))}
        </Typeahead>
      </Panel>
    </PanelRow>
  ),
};

// ─── Label ────────────────────────────────────────────────────────────────────

/** Label, helper text, the required marker and a label badge. */
export const Label: Story = {
  render: () => (
    <PanelGrid>
      <Panel title="label + helperText">
        <Typeahead
          name="label-helper"
          label="Language"
          helperText="Helper text">
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="required">
        <Typeahead
          name="label-required"
          label="Language"
          required
          validationSchema={{ required: 'Language is required' }}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="labelBadge">
        <Typeahead
          name="label-badge"
          label="Recruiter"
          labelBadge={{ text: 'default' }}
          defaultValue={[3]}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="no label">
        <Typeahead name="label-none" placeholder="Search options">
          {itemOptions()}
        </Typeahead>
      </Panel>
    </PanelGrid>
  ),
};

// ─── Behaviour ────────────────────────────────────────────────────────────────

const CustomValuesExample = () => {
  const form = useForm<FieldValues>({
    defaultValues: { 'custom-values': [1, 2, 3, 'four'] },
  });
  return (
    <FormProvider {...form}>
      <Typeahead
        name="custom-values"
        label="Options or custom values"
        helperText="Type “five” and press Enter. Custom values are blue."
        isMultiple
        allowCustomValues
        width={400}
        renderOption={highlight}>
        {itemOptions()}
      </Typeahead>
      <ValueReadout value={form.watch('custom-values')} />
    </FormProvider>
  );
};

/** Opt-outs of the default typing behaviour, and custom values. */
export const Behaviour: Story = {
  render: () => (
    <PanelRow>
      <Panel title="autoSelect: false (single)">
        <Typeahead
          name="autoselect-single"
          label="Label"
          helperText="Type “First”: it is not selected"
          autoSelect={false}
          renderOption={highlight}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="autoSelect: false (multiple)">
        <Typeahead
          name="autoselect-multiple"
          label="Label"
          helperText="Type “First”: it is not selected"
          isMultiple
          autoSelect={false}
          defaultValue={[2]}
          renderOption={highlight}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="filterOptions: false">
        <Typeahead
          name="no-filter"
          label="Label"
          helperText="Typing keeps every option in the list"
          filterOptions={false}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="allowCustomValues">
        <CustomValuesExample />
      </Panel>
    </PanelRow>
  ),
};

// ─── States ───────────────────────────────────────────────────────────────────

const DisabledWithIcons = () => {
  const theme = useTheme();
  return (
    <Typeahead
      name="state-disabled-icons"
      label="Section"
      helperText="Helper text"
      isMultiple
      disabled
      width={400}
      defaultValue={[3, 2]}
      startIcon={<Icon name="user" size={16} color={theme.colors.grey} />}
      renderOption={(data) => iconOptionLabel(data, theme.colors.grey)}>
      {iconOptions(theme.colors.grey)}
    </Typeahead>
  );
};

/** Success, error, disabled, and the list held open with `isOpen`. */
export const States: Story = {
  render: () => (
    <PanelRow>
      <Panel title="success">
        <Typeahead
          name="state-success"
          label="Label"
          helperText="Helper text"
          success
          defaultValue={[3]}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="error">
        <Typeahead name="state-error" label="Label" error={requiredError}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="disabled">
        <Typeahead
          name="state-disabled"
          label="Label"
          helperText="Helper text"
          disabled
          defaultValue={[3]}>
          {itemOptions()}
        </Typeahead>
      </Panel>
      <Panel title="disabled, multiple with icons">
        <DisabledWithIcons />
      </Panel>
      <Panel title="isOpen" style={{ minHeight: 340 }}>
        <Typeahead name="state-open" label="Label" isOpen>
          {itemOptions()}
        </Typeahead>
      </Panel>
    </PanelRow>
  ),
};

// ─── Controlled and form ──────────────────────────────────────────────────────

/** Steps through the items one at a time, then an empty selection. */
const useCycle = (onStep: (next: TypeaheadValue[]) => void) => {
  const index = useRef(0);
  return () => {
    index.current = (index.current + 1) % items.length;
    onStep(index.current === items.length - 1 ? [] : [items[index.current].id]);
  };
};

const ControlledValueExample = () => {
  const [value, setValue] = useState<TypeaheadValue[]>([items[0].id]);
  const next = useCycle(setValue);
  return (
    <Fragment>
      <Typeahead
        name="controlled-value"
        label="Label"
        isMultiple
        value={value}
        onChange={(item, isSelected) =>
          setValue((prev) =>
            isSelected ? [...prev, item] : prev.filter((v) => v !== item),
          )
        }
        onClearAll={() => setValue([])}
        renderOption={highlight}>
        {itemOptions()}
      </Typeahead>
      <Button
        variant="secondary"
        size="small"
        text="Next value"
        onClick={next}
        css={{ marginTop: 12 }}
      />
      <ValueReadout value={value} />
    </Fragment>
  );
};

const FormSetValueExample = () => {
  const name = 'form-set-value';
  const form = useForm<FieldValues>({
    defaultValues: { [name]: [items[0].id] },
  });
  const next = useCycle((value) =>
    form.setValue(name, value, { shouldValidate: true }),
  );
  return (
    <FormProvider {...form}>
      <Typeahead
        name={name}
        label="Label"
        isMultiple
        validationSchema={{ required: 'Required' }}
        renderOption={highlight}>
        {itemOptions()}
      </Typeahead>
      <Button
        variant="secondary"
        size="small"
        text="Next value"
        onClick={next}
        css={{ marginTop: 12 }}
      />
      <ValueReadout value={form.watch(name)} />
    </FormProvider>
  );
};

const RuntimeOptionsExample = () => {
  const [list, setList] = useState(items);
  const addItem = () =>
    setList((prev) => {
      const id = prev[prev.length - 1].id + 1;
      return [...prev, { id, label: `New item #${id}`, value: id }];
    });
  return (
    <Fragment>
      <Typeahead
        name="runtime-options"
        label="Label"
        isMultiple
        defaultValue={[3]}
        renderOption={highlight}>
        {itemOptions(list)}
      </Typeahead>
      <Button
        variant="secondary"
        size="small"
        text="Add an option"
        onClick={addItem}
        css={{ marginTop: 12 }}
      />
    </Fragment>
  );
};

const RequiredOnChangeExample = () => {
  const name = 'required-on-change';
  const form = useForm<FieldValues>();
  const {
    watch,
    setError,
    clearErrors,
    formState: { isDirty },
  } = form;
  const value = watch(name);
  useEffect(() => {
    if (!isDirty) return;
    if (Array.isArray(value) && !value.length) {
      setError(name, requiredError);
    } else {
      clearErrors(name);
    }
  }, [value, isDirty]);
  return (
    <FormProvider {...form}>
      <Typeahead
        name={name}
        label="Label"
        helperText="Remove every chip to see the error"
        isMultiple
        defaultValue={[3, 2]}
        validationSchema={{ required: 'Required' }}
        renderOption={highlight}>
        {itemOptions()}
      </Typeahead>
    </FormProvider>
  );
};

/**
 * The value driven from outside: by `value` + `onChange`, by react-hook-form's
 * `setValue`, options that change at runtime, and a required rule checked on
 * every change.
 */
export const ControlledAndForm: Story = {
  name: 'Controlled and form',
  render: () => (
    <PanelRow>
      <Panel title="value + onChange">
        <ControlledValueExample />
      </Panel>
      <Panel title="react-hook-form setValue">
        <FormSetValueExample />
      </Panel>
      <Panel title="options added at runtime">
        <RuntimeOptionsExample />
      </Panel>
      <Panel title="required, checked on change">
        <RequiredOnChangeExample />
      </Panel>
    </PanelRow>
  ),
};

// ─── Example with content ─────────────────────────────────────────────────────

const ModalExample = () => (
  <Panel width={420} elevated>
    <p style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 700 }}>
      Assign reviewers
    </p>
    <SkeletonGroup label="Loading description">
      <SkeletonText lines={2} />
    </SkeletonGroup>
    <div style={{ margin: '16px 0 24px' }}>
      <Typeahead
        name="example-reviewers"
        label="Reviewers"
        placeholder="Search people"
        isMultiple
        width="100%"
        defaultValue={['2']}
        renderOption={highlight}>
        {managerOptions()}
      </Typeahead>
    </div>
    <Stack direction="row" gap={12}>
      <Button variant="secondary" size="small" text="Cancel" block />
      <Button variant="primary" size="small" text="Assign" block />
    </Stack>
  </Panel>
);

const ProfileFormExample = () => (
  <Panel width={420} title="Candidate profile">
    <SkeletonGroup label="Loading form">
      <SkeletonForm fields={1} actions={false} />
    </SkeletonGroup>
    <Stack gap={16} style={{ margin: '16px 0' }}>
      <Typeahead
        name="example-skills"
        label="Skills"
        helperText="Type “front” to pick from a whole group"
        required
        isMultiple
        searchByGroup
        width="100%"
        defaultValue={['React', 'Go']}
        renderOption={highlight}>
        {skillGroups.map((group) => (
          <TypeaheadOptionGroup key={group.label} label={group.label}>
            {group.items.map((skill) => (
              <TypeaheadOption key={skill} value={skill} label={skill}>
                {skill}
              </TypeaheadOption>
            ))}
          </TypeaheadOptionGroup>
        ))}
      </Typeahead>
      <Typeahead
        name="example-country"
        label="Country"
        width="100%"
        defaultValue={['Poland']}
        renderOption={highlight}>
        {countries.map((country) => (
          <TypeaheadOption key={country} value={country} label={country}>
            {country}
          </TypeaheadOption>
        ))}
      </Typeahead>
    </Stack>
    <SkeletonGroup label="Loading form">
      <SkeletonForm fields={1} />
    </SkeletonGroup>
  </Panel>
);

const FilterBarExample = () => (
  <Panel width={640} title="Filters above a list">
    <Stack direction="row" gap={16} align="flex-end" wrap>
      <Typeahead
        name="example-certifications"
        label="Certifications"
        isMultiple
        singleLine
        width={320}
        defaultValue={certifications.slice(0, 3)}
        renderOption={highlight}>
        {certificationOptions()}
      </Typeahead>
      <Typeahead
        name="example-section"
        label="Section"
        width={220}
        startIcon={<Icon name="user" size={16} />}
        renderOption={(data) => iconOptionLabel(data)}>
        {iconOptions()}
      </Typeahead>
    </Stack>
    <div style={{ marginTop: 16 }}>
      <SkeletonGroup label="Loading results">
        <SkeletonListItem count={3} lines={1} chips={1} avatarSize={40} />
      </SkeletonGroup>
    </div>
  </Panel>
);

/**
 * The typeahead in real layouts: a modal, a form and a filter bar above a
 * list. Skeletons stand in for the content around it.
 */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <PanelRow>
      <ModalExample />
      <ProfileFormExample />
      <FilterBarExample />
    </PanelRow>
  ),
};
