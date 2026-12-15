import { ReactNode, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { Caption, PanelGrid, PanelStack, storyCanvas } from '@storybook-layout';

import { IconButton } from '@components/IconButton';
import { SkeletonForm, SkeletonText } from '@components/Skeleton';

import { Collapse } from './Collapse';
import {
  CollapseActionsState,
  CollapseHeaderColor,
  CollapseProps,
  CollapseSize,
} from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_COLLAPSE_PROPS = [
  'title',
  'icon',
  'actions',
  'children',
  'open',
  'defaultOpen',
  'onOpenChange',
  'size',
  'arrowPosition',
  'headerColor',
  'shadow',
  'keepMounted',
  'headingLevel',
];

const SIZES: CollapseSize[] = ['large', 'medium', 'small'];

const BODY =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse ut lectus mi. In a lorem et leo blandit vehicula. Etiam non malesuada ipsum, sed blandit ante. Integer dictum risus mauris, et ultricies tortor accumsan eget.';

/**
 * The design's edit action: a 32px secondary button for large and medium, a
 * plain 20px icon for small. Rendered from the actions function, so the icon
 * takes the header's colour and the button fill is a light tint of it, which
 * stays visible on any headerColor.
 */
const EditAction = ({ color, iconSize }: CollapseActionsState) =>
  iconSize < 24 ? (
    <IconButton
      icon="edit"
      aria-label="Edit"
      transparent
      styles={{
        button: { width: 20, height: 20, padding: 0 },
        iconColor: color,
      }}
    />
  ) : (
    <IconButton
      icon="edit"
      aria-label="Edit"
      styles={{
        button: {
          width: 32,
          height: 32,
          borderRadius: 8,
          background: `color-mix(in srgb, ${color} 8%, transparent)`,
        },
        iconColor: color,
        icon: { width: 16, height: 16 },
      }}
    />
  );

/** A captioned section straight on the canvas: Collapse is its own card. */
const Section = ({
  title,
  children,
  width,
}: {
  title: string;
  children: ReactNode;
  width?: number;
}) => (
  <div style={{ maxWidth: width, minWidth: 0 }}>
    <Caption style={{ marginBottom: 12 }}>{title}</Caption>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {children}
    </div>
  </div>
);

const meta: Meta<typeof Collapse> = {
  title: 'Components/Collapse',
  component: Collapse,
  excludeStories: ['DOCUMENTED_COLLAPSE_PROPS'],
  decorators: [storyCanvas],
  parameters: {
    controls: { include: DOCUMENTED_COLLAPSE_PROPS },
  },
  args: {
    title: 'Title',
    icon: 'settings',
    defaultOpen: true,
    size: 'large',
    arrowPosition: 'right',
    headerColor: 'grey',
    shadow: true,
    keepMounted: false,
    headingLevel: 3,
    children: BODY,
  },
  argTypes: {
    title: { control: 'text' },
    icon: {
      control: 'select',
      options: [undefined, 'settings', 'calendar', 'user', 'document'],
    },
    actions: { control: false },
    children: { control: 'text' },
    open: { control: false },
    onOpenChange: { control: false },
    size: { control: 'inline-radio', options: SIZES },
    arrowPosition: { control: 'inline-radio', options: ['left', 'right'] },
    headerColor: { control: 'text' },
    headingLevel: { control: 'inline-radio', options: [2, 3, 4, 5, 6] },
  },
};

export default meta;

type Story = StoryObj<typeof Collapse>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 800 }}>
      <Collapse
        // Remount when the initial state changes, so the control applies.
        key={String(args.defaultOpen)}
        {...args}
        actions={EditAction}
      />
    </div>
  ),
};

/**
 * Every size, open and closed, with the chevron on either side. Medium keeps
 * the large title and shrinks only the header and body.
 */
export const SizesAndArrowPosition: Story = {
  name: 'Sizes and arrow position',
  render: () => (
    <PanelGrid minWidth={480}>
      {(['right', 'left'] as const).flatMap((arrowPosition) => (
        <Section
          key={arrowPosition}
          title={`arrowPosition: ${arrowPosition}${arrowPosition === 'right' ? ' (default)' : ''}`}>
          {SIZES.map((size) => (
            <PanelStack key={size}>
              <Collapse
                title={`${size} — open`}
                icon="settings"
                size={size}
                arrowPosition={arrowPosition}
                actions={EditAction}
                defaultOpen>
                {BODY}
              </Collapse>
              <Collapse
                title={`${size} — closed`}
                icon="settings"
                size={size}
                arrowPosition={arrowPosition}
                actions={EditAction}>
                {BODY}
              </Collapse>
            </PanelStack>
          ))}
        </Section>
      ))}
    </PanelGrid>
  ),
};

/** Title only, with a kit icon, with any node as the icon, and with actions. */
export const Header: Story = {
  render: () => (
    <Section title="Header content" width={800}>
      <Collapse title="Title only">{BODY}</Collapse>
      <Collapse title="Kit icon by name" icon="calendar">
        {BODY}
      </Collapse>
      <Collapse
        title="Node as the icon"
        icon={
          <span
            style={{
              display: 'inline-block',
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: '#4178e1',
            }}
          />
        }>
        {BODY}
      </Collapse>
      <Collapse
        title="With actions"
        icon="settings"
        actions={(state) => (
          <>
            <EditAction {...state} />
            <IconButton
              icon="bin"
              aria-label="Delete"
              transparent
              styles={{ iconColor: state.color }}
            />
          </>
        )}>
        {BODY}
      </Collapse>
      <Collapse
        title={
          <span style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
            Node title
            <span style={{ fontSize: 14, fontWeight: 500, color: '#55575a' }}>
              with a subtitle
            </span>
          </span>
        }>
        {BODY}
      </Collapse>
    </Section>
  ),
};

const HEADER_COLORS: { color: CollapseHeaderColor; label: string }[] = [
  { color: 'grey', label: 'grey (default)' },
  { color: 'white', label: 'white' },
  { color: 'blue6', label: 'theme key: blue6' },
  { color: '#0e4bc1', label: 'CSS colour: #0e4bc1' },
];

/**
 * The header fill while open; a closed header is always white. On a dark
 * colour the title, chevron and kit icon switch to white.
 */
export const HeaderColorsAndShadow: Story = {
  name: 'Header colours and shadow',
  render: () => (
    <PanelStack>
      <PanelGrid minWidth={360}>
        {HEADER_COLORS.map(({ color, label }) => (
          <Section key={label} title={`headerColor: ${label}`}>
            <Collapse
              title="Title"
              icon="settings"
              headerColor={color}
              actions={EditAction}
              defaultOpen>
              {BODY}
            </Collapse>
          </Section>
        ))}
      </PanelGrid>
      <PanelGrid minWidth={360}>
        <Section title="shadow: true (default)">
          <Collapse title="Title" icon="settings" defaultOpen>
            {BODY}
          </Collapse>
        </Section>
        <Section title="shadow: false, headerColor: white">
          <Collapse
            title="Title"
            icon="settings"
            shadow={false}
            headerColor="white"
            defaultOpen>
            {BODY}
          </Collapse>
        </Section>
      </PanelGrid>
    </PanelStack>
  ),
};

/**
 * Uncontrolled with `defaultOpen`, controlled with `open` (here only one open
 * at a time), and `keepMounted`.
 */
export const OpenState: Story = {
  name: 'Open state',
  render: function Render() {
    const [openId, setOpenId] = useState<string | null>('first');
    const toggle = (id: string) => (open: boolean) =>
      setOpenId(open ? id : null);
    return (
      <PanelGrid minWidth={420}>
        <Section title="uncontrolled: defaultOpen / closed">
          <Collapse title="Starts open" defaultOpen>
            {BODY}
          </Collapse>
          <Collapse title="Starts closed">{BODY}</Collapse>
        </Section>
        <Section title="controlled: one open at a time">
          {['first', 'second', 'third'].map((id) => (
            <Collapse
              key={id}
              title={`Section ${id}`}
              size="medium"
              open={openId === id}
              onOpenChange={toggle(id)}>
              {BODY}
            </Collapse>
          ))}
        </Section>
      </PanelGrid>
    );
  },
};

const SettingsSection = (props: Omit<CollapseProps, 'children'>) => (
  <Collapse {...props} actions={EditAction}>
    <SkeletonForm fields={4} columns={2} />
  </Collapse>
);

/** Collapse in real layouts. */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: function Render() {
    const [openMonth, setOpenMonth] = useState<string | null>(null);
    return (
      <PanelGrid minWidth={480}>
        <Section title="Settings page">
          <SettingsSection title="General" icon="settings" defaultOpen />
          <SettingsSection title="Notifications" icon="notification" />
          <SettingsSection title="Integrations" icon="link" />
        </Section>
        <Section title="Compact history list">
          {['December 2026', 'November 2026', 'October 2026'].map((month) => (
            <Collapse
              key={month}
              title={month}
              size="small"
              headerColor="white"
              shadow={false}
              open={openMonth === month}
              onOpenChange={(open) => setOpenMonth(open ? month : null)}>
              <SkeletonText lines={4} />
            </Collapse>
          ))}
        </Section>
        <Section title="Sidebar filters">
          <Collapse
            title="Status"
            size="small"
            arrowPosition="left"
            headerColor="white"
            defaultOpen>
            <SkeletonText lines={3} />
          </Collapse>
          <Collapse
            title="Department"
            size="small"
            arrowPosition="left"
            headerColor="white">
            <SkeletonText lines={2} />
          </Collapse>
        </Section>
      </PanelGrid>
    );
  },
};
