import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { MemoryRouter } from 'react-router-dom';
import {
  Matrix,
  Panel,
  PanelGrid,
  PanelRow,
  Stack,
  storyCanvas,
} from '@storybook-layout';

import {
  Skeleton,
  SkeletonForm,
  SkeletonGroup,
  SkeletonListItem,
  SkeletonText,
} from '@components/Skeleton';

import { TextLink } from './TextLink';
import { TextLinkColor, TextLinkSize } from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_TEXT_LINK_PROPS = [
  'children',
  'to',
  'href',
  'target',
  'size',
  'color',
  'startIcon',
  'endIcon',
  'underline',
  'disabled',
];

const SIZES: TextLinkSize[] = ['small', 'medium', 'large'];
const STATES = ['default', 'hover', 'focus', 'disabled'] as const;
const ICON_OPTIONS = [
  undefined,
  'carrot-left',
  'carrot-right',
  'follow-link',
  'link',
  'email',
];

/** A node icon: keeps its own colour whatever the link colour is. */
const Badge = () => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '0 6px',
      borderRadius: 8,
      background: '#52c587',
      color: '#fff',
      fontSize: 10,
      lineHeight: '16px',
    }}>
    new
  </span>
);

const meta: Meta<typeof TextLink> = {
  title: 'Components/TextLink',
  component: TextLink,
  excludeStories: ['DOCUMENTED_TEXT_LINK_PROPS'],
  decorators: [
    storyCanvas,
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: {
    controls: { include: DOCUMENTED_TEXT_LINK_PROPS },
    pseudo: {
      hover: ['[data-pseudo="hover"]'],
      focusVisible: ['[data-pseudo="focus"]'],
    },
  },
  args: {
    children: 'Link Text',
    href: '#',
    size: 'medium',
    color: 'primary',
    underline: true,
    disabled: false,
  },
  argTypes: {
    children: { control: 'text' },
    to: { control: 'text' },
    href: { control: 'text' },
    target: {
      control: 'inline-radio',
      options: [undefined, '_self', '_blank'],
    },
    size: { control: 'inline-radio', options: SIZES },
    color: { control: 'text' },
    startIcon: { control: 'select', options: ICON_OPTIONS },
    endIcon: { control: 'select', options: ICON_OPTIONS },
    underline: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

export default meta;

type Story = StoryObj<typeof TextLink>;

export const Default: Story = {
  args: { startIcon: 'carrot-right', endIcon: 'carrot-right' },
  render: (args) => (
    <Panel>
      <TextLink {...args} />
    </Panel>
  ),
};

/** Every size in every state, for both preset colours. */
export const SizesAndStates: Story = {
  name: 'Sizes and states',
  render: () => (
    <PanelGrid minWidth={760}>
      {(['primary', 'neutral'] as const).map((color) => (
        <Panel
          key={color}
          title={color === 'primary' ? 'primary (default)' : 'neutral'}>
          <Matrix
            rows={SIZES}
            columns={STATES}
            rowGap={16}
            renderCell={(size, state) => (
              <TextLink
                href="#"
                size={size}
                color={color}
                startIcon="carrot-right"
                endIcon="carrot-right"
                disabled={state === 'disabled'}
                {...{ 'data-pseudo': state }}>
                Link Text
              </TextLink>
            )}
          />
        </Panel>
      ))}
    </PanelGrid>
  ),
};

/** No icons, a start or end icon, both, and a node instead of a named icon. */
export const Icons: Story = {
  render: () => (
    <PanelGrid minWidth={200}>
      <Panel title="no icons">
        <TextLink href="#">Link Text</TextLink>
      </Panel>
      <Panel title="startIcon">
        <TextLink href="#" startIcon="carrot-left">
          Back
        </TextLink>
      </Panel>
      <Panel title="endIcon">
        <TextLink href="#" endIcon="follow-link">
          Open report
        </TextLink>
      </Panel>
      <Panel title="both">
        <TextLink href="#" startIcon="email" endIcon="carrot-right">
          Write to us
        </TextLink>
      </Panel>
      <Panel title="node icon">
        <TextLink href="#" endIcon={<Badge />}>
          Release notes
        </TextLink>
      </Panel>
    </PanelGrid>
  ),
};

const COLORS: { color: TextLinkColor; label: string }[] = [
  { color: 'primary', label: 'primary (default)' },
  { color: 'neutral', label: 'neutral' },
  { color: 'green', label: 'theme key: green' },
  { color: '#e5484d', label: 'CSS colour: #e5484d' },
];

/**
 * The colour paints the text and named icons, also on hover. A node icon
 * keeps its own colours. A custom colour darkens on hover and turns half
 * transparent when disabled.
 */
export const Colors: Story = {
  render: () => (
    <PanelGrid minWidth={240}>
      {COLORS.map(({ color, label }) => (
        <Panel key={label} title={label}>
          <Stack gap={12} align="flex-start">
            <TextLink href="#" color={color}>
              Text only
            </TextLink>
            <TextLink
              href="#"
              color={color}
              startIcon="link"
              endIcon="carrot-right">
              Named icons
            </TextLink>
            <TextLink
              href="#"
              color={color}
              endIcon="carrot-right"
              {...{ 'data-pseudo': 'hover' }}>
              Hover
            </TextLink>
            <TextLink href="#" color={color} endIcon={<Badge />}>
              Node icon
            </TextLink>
            <TextLink href="#" color={color} endIcon="carrot-right" disabled>
              Disabled
            </TextLink>
          </Stack>
        </Panel>
      ))}
    </PanelGrid>
  ),
};

/**
 * The underline is on by default and can be turned off. It is the text colour
 * at 40% strength, full strength on hover and focus.
 */
export const Underline: Story = {
  render: () => (
    <PanelGrid minWidth={240}>
      <Panel title="underline: true (default)">
        <TextLink href="#" endIcon="carrot-right">
          Link Text
        </TextLink>
      </Panel>
      <Panel title="underline: false">
        <TextLink href="#" endIcon="carrot-right" underline={false}>
          Link Text
        </TextLink>
      </Panel>
    </PanelGrid>
  ),
};

/** `to` renders a react-router link, `href` a plain anchor. */
export const Destinations: Story = {
  render: () => (
    <PanelGrid minWidth={240}>
      <Panel title='to="/settings" (router)'>
        <TextLink to="/settings">Settings</TextLink>
      </Panel>
      <Panel title='href="https://…" target="_blank"'>
        <TextLink
          href="https://www.example.com"
          target="_blank"
          endIcon="follow-link">
          Help centre
        </TextLink>
      </Panel>
      <Panel title='href="mailto:…"'>
        <TextLink href="mailto:support@example.com" startIcon="email">
          support@example.com
        </TextLink>
      </Panel>
    </PanelGrid>
  ),
};

const SignInExample = () => (
  <Panel width={380} elevated title="Sign-in form">
    <SkeletonGroup label="Loading sign-in form">
      <SkeletonForm fields={2} actions={false} />
    </SkeletonGroup>
    <Stack direction="row" style={{ justifyContent: 'space-between' }}>
      <TextLink href="#" size="small" color="neutral">
        Forgot password?
      </TextLink>
      <TextLink href="#" size="small">
        Sign up
      </TextLink>
    </Stack>
  </Panel>
);

const WidgetExample = () => (
  <Panel width={380} title="Widget header">
    <Stack
      direction="row"
      align="center"
      style={{ justifyContent: 'space-between' }}>
      <span style={{ fontSize: 16, fontWeight: 700 }}>Recent requests</span>
      <TextLink
        to="/requests"
        size="small"
        endIcon="carrot-right"
        underline={false}>
        View all
      </TextLink>
    </Stack>
    <SkeletonGroup label="Loading requests">
      <SkeletonListItem count={3} lines={1} chips={0} avatarSize={32} />
    </SkeletonGroup>
  </Panel>
);

const PageExample = () => (
  <Panel width={520} title="Detail page">
    <TextLink
      to="/employees"
      startIcon="carrot-left"
      color="neutral"
      underline={false}>
      Back to employees
    </TextLink>
    <Skeleton height={28} width="60%" animation="none" />
    <SkeletonText lines={3} animation="none" />
    <p style={{ margin: 0, fontSize: 14, lineHeight: '20px' }}>
      Payslips are published on the 25th. Read the{' '}
      <TextLink href="https://www.example.com" target="_blank" size="small">
        payroll policy
      </TextLink>{' '}
      or{' '}
      <TextLink href="mailto:payroll@example.com" size="small">
        contact payroll
      </TextLink>
      .
    </p>
  </Panel>
);

/** TextLink in real layouts: a form, a widget header and a detail page. */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <PanelRow>
      <SignInExample />
      <WidgetExample />
      <PageExample />
    </PanelRow>
  ),
};
