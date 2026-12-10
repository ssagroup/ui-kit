import { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { Panel, PanelGrid, storyCanvas } from '@storybook-layout';

import Avatar, { AvatarSizes } from '@components/Avatar';
import { Chip } from '@components/Chip';
import { getStorybookAvatar } from '@storybook-assets/avatars';

import { Typeahead } from './Typeahead';
import { TypeaheadOption } from './components';
import { TYPEAHEAD_AUTO_CHIP_COLORS } from './utils';

const meta: Meta<typeof Typeahead> = {
  title: 'Dev Playground/Typeahead chip colours',
  component: Typeahead,
  decorators: [storyCanvas],
  parameters: { controls: { disable: true } },
};

export default meta;

type Story = StoryObj<typeof Typeahead>;

const Case = ({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) => (
  <Panel title={title}>
    <div style={{ fontSize: 12, color: '#55575a', marginBottom: 8 }}>
      {note}
    </div>
    {children}
  </Panel>
);

const skills = [
  'React',
  'TypeScript',
  'Node.js',
  'PostgreSQL',
  'GraphQL',
  'Docker',
  'Kubernetes',
  'AWS',
  'Figma',
  'Playwright',
  'Go',
  'Rust',
];

const people = [
  { id: 'u1', name: 'John Doe', avatar: getStorybookAvatar(0) },
  { id: 'u2', name: 'Jane Smith', avatar: getStorybookAvatar(1) },
  { id: 'u3', name: 'Bob Johnson', avatar: getStorybookAvatar(2) },
];

const skillOptions = () =>
  skills.map((skill) => (
    <TypeaheadOption key={skill} value={skill} label={skill}>
      {skill}
    </TypeaheadOption>
  ));

/** Real consumer cases and edge cases for coloured chips. */
export const Cases: Story = {
  render: () => (
    <PanelGrid minWidth={360}>
      <Case
        title="Parity with outlined Chip"
        note="Each auto palette colour as a Typeahead chip (top) and an outlined Chip (bottom) — should match.">
        <Typeahead
          name="dev-parity"
          isMultiple
          width={420}
          chipColors={(value) => String(value)}
          defaultValue={[...TYPEAHEAD_AUTO_CHIP_COLORS]}>
          {TYPEAHEAD_AUTO_CHIP_COLORS.map((color) => (
            <TypeaheadOption key={color} value={color} label={color}>
              {color}
            </TypeaheadOption>
          ))}
        </Typeahead>
        <div
          style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
          {TYPEAHEAD_AUTO_CHIP_COLORS.map((color) => (
            <Chip
              key={color}
              label={color}
              color={color}
              variant="outlined"
              size="small"
            />
          ))}
        </div>
      </Case>
      <Case
        title="Many values, auto"
        note="12 values on 5 colours — repeats are expected; same value, same colour.">
        <Typeahead
          name="dev-many"
          isMultiple
          chipColors="auto"
          defaultValue={skills}>
          {skillOptions()}
        </Typeahead>
      </Case>
      <Case
        title="singleLine + auto"
        note="Colours survive truncation and the +N counter.">
        <Typeahead
          name="dev-single-line"
          isMultiple
          singleLine
          chipColors="auto"
          defaultValue={skills.slice(0, 6)}>
          {skillOptions()}
        </Typeahead>
      </Case>
      <Case
        title="Avatars + auto"
        note="People picker: avatar sits inside the coloured chip.">
        <Typeahead
          name="dev-avatars"
          isMultiple
          chipColors="auto"
          defaultValue={people.map(({ id }) => id)}>
          {people.map(({ id, name, avatar }) => (
            <TypeaheadOption
              key={id}
              value={id}
              label={name}
              avatar={<Avatar size={AvatarSizes.small} image={avatar} />}>
              {name}
            </TypeaheadOption>
          ))}
        </Typeahead>
      </Case>
      <Case
        title="Light hex palette"
        note="Pale colours: border stays pale, text is darkened to stay readable.">
        <Typeahead
          name="dev-light"
          isMultiple
          chipColors={['#fff3c4', '#c4f1ff', '#ffd6e7']}
          defaultValue={skills.slice(0, 4)}>
          {skillOptions()}
        </Typeahead>
      </Case>
      <Case
        title="Function, partial colouring"
        note="Only cloud skills coloured; the rest return undefined and stay grey.">
        <Typeahead
          name="dev-function"
          isMultiple
          chipColors={(value) =>
            ['Docker', 'Kubernetes', 'AWS'].includes(String(value))
              ? 'turquoise'
              : undefined
          }
          defaultValue={['React', 'Docker', 'AWS', 'Go']}>
          {skillOptions()}
        </Typeahead>
      </Case>
      <Case
        title="Custom values + auto"
        note="Type and press Enter: typed values keep the blue custom style.">
        <Typeahead
          name="dev-custom"
          isMultiple
          allowCustomValues
          chipColors="auto"
          defaultValue={['React', 'my-own-skill']}>
          {skillOptions()}
        </Typeahead>
      </Case>
      <Case
        title="Option color over chipColors"
        note="Rust has color='error'; the rest follow the palette.">
        <Typeahead
          name="dev-override"
          isMultiple
          chipColors={['purple']}
          defaultValue={['Go', 'Rust']}>
          {skills.map((skill) => (
            <TypeaheadOption
              key={skill}
              value={skill}
              label={skill}
              color={skill === 'Rust' ? 'error' : undefined}>
              {skill}
            </TypeaheadOption>
          ))}
        </Typeahead>
      </Case>
      <Case title="Disabled" note="Colours kept, dimmed like a disabled Chip.">
        <Typeahead
          name="dev-disabled"
          isMultiple
          disabled
          chipColors="auto"
          defaultValue={skills.slice(0, 4)}>
          {skillOptions()}
        </Typeahead>
      </Case>
    </PanelGrid>
  ),
};
