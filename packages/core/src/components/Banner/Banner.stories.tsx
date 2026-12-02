import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { fn } from 'storybook/test';
import { useState } from 'react';
import {
  Caption,
  Panel,
  PanelGrid,
  PanelStack,
  Stack,
  storyCanvas,
} from '@storybook-layout';

import Button from '@components/Button';
import { TextLink } from '@components/TextLink';
import {
  Skeleton,
  SkeletonForm,
  SkeletonGroup,
  SkeletonListItem,
  SkeletonText,
} from '@components/Skeleton';

import { Banner } from './Banner';
import { BannerColor } from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_BANNER_PROPS = [
  'children',
  'color',
  'icon',
  'action',
  'secondaryAction',
  'onClose',
  'closeLabel',
  'truncate',
  'width',
];

const ICON_OPTIONS = [
  'check-circle',
  'info-circle-filled',
  'warning-circle-outline',
  'attention-circle',
  null,
];

const LONG_TEXT =
  'Scheduled maintenance: the payroll module will be unavailable on Sunday from 02:00 to 04:00 UTC while we move it to new servers. Save your drafts before then, unsent payslips will not be lost.';

/** A node icon: keeps its own colour whatever the banner colour is. */
const Badge = () => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '0 6px',
      borderRadius: 8,
      background: '#fff',
      color: '#2b2d31',
      fontSize: 10,
      lineHeight: '16px',
      fontWeight: 700,
    }}>
    NEW
  </span>
);

const meta: Meta<typeof Banner> = {
  title: 'Components/Banner',
  component: Banner,
  excludeStories: ['DOCUMENTED_BANNER_PROPS'],
  decorators: [storyCanvas],
  parameters: {
    // Only Default renders from args. The other stories ignore them, and for a
    // render without an args parameter Storybook skips include and lists every
    // inherited DOM prop, so their Controls panel is turned off.
    controls: { include: DOCUMENTED_BANNER_PROPS, disable: true },
  },
  args: {
    children: 'Banner Text',
    color: 'primary',
    icon: 'check-circle',
    action: { label: 'Button' },
    secondaryAction: { label: 'Button' },
    onClose: fn(),
    closeLabel: 'Close',
    truncate: false,
    width: '100%',
  },
  argTypes: {
    children: { control: 'text' },
    color: { control: 'text' },
    icon: { control: 'select', options: ICON_OPTIONS },
    action: { control: 'object' },
    secondaryAction: { control: 'object' },
    onClose: { control: false },
    closeLabel: { control: 'text' },
    truncate: { control: 'boolean' },
    width: { control: 'text' },
  },
};

export default meta;

type Story = StoryObj<typeof Banner>;

export const Default: Story = {
  parameters: { controls: { disable: false } },
  render: (args) => (
    <Panel>
      <Banner {...args} />
    </Panel>
  ),
};

const COLORS: { color: BannerColor; label: string }[] = [
  { color: 'primary', label: 'primary (default)' },
  { color: 'secondary', label: 'secondary' },
  { color: 'success', label: 'success' },
  { color: 'warning', label: 'warning' },
  { color: 'error', label: 'error' },
  { color: 'purpleVivid', label: 'theme key: purpleVivid' },
  { color: '#fde47d', label: 'CSS colour: #fde47d' },
];

/**
 * The five presets follow the design. A theme key or CSS colour gets white or
 * dark text, icon and buttons, whichever reads better on it.
 */
export const Colors: Story = {
  render: () => (
    <PanelStack>
      {COLORS.map(({ color, label }) => (
        <Panel key={label} title={label}>
          <Banner
            color={color}
            action={{ label: 'Button' }}
            secondaryAction={{ label: 'Button' }}
            onClose={() => {}}>
            Banner Text
          </Banner>
        </Panel>
      ))}
    </PanelStack>
  ),
};

/**
 * Every part except the message is optional: the icon, up to two actions and
 * the close button.
 */
export const Content: Story = {
  render: () => (
    <PanelStack>
      <Panel title="message only (icon: null)">
        <Banner icon={null}>Your profile is 80% complete</Banner>
      </Panel>
      <Panel title="icon: 'check-circle' (default)">
        <Banner>Your profile is 80% complete</Banner>
      </Panel>
      <Panel title="icon: kit icon name">
        <Banner color="warning" icon="warning-circle-outline">
          Your password expires in 5 days
        </Banner>
      </Panel>
      <Panel title="icon: node">
        <Banner icon={<Badge />}>
          Time-off requests now support half days
        </Banner>
      </Panel>
      <Panel title="action">
        <Banner action={{ label: 'Complete profile' }}>
          Your profile is 80% complete
        </Banner>
      </Panel>
      <Panel title="action + secondaryAction">
        <Banner
          action={{ label: 'Upgrade' }}
          secondaryAction={{ label: 'Compare plans' }}>
          Your trial ends in 3 days
        </Banner>
      </Panel>
      <Panel title="onClose (close button)">
        <Banner color="secondary" onClose={() => {}}>
          You are viewing the company as an administrator
        </Banner>
      </Panel>
      <Panel title="inline markup in children">
        <Banner color="secondary" icon="info-circle-filled">
          <span>
            New holiday policy from <b>1 January</b>.{' '}
            <TextLink href="#" size="medium" color="neutral">
              Read the policy
            </TextLink>
          </span>
        </Banner>
      </Panel>
    </PanelStack>
  ),
};

/**
 * A long message wraps by default and the banner grows taller. With
 * `truncate` it stays on one line and the full text shows in a tooltip on
 * hover.
 */
export const LongText: Story = {
  name: 'Long text',
  render: () => (
    <PanelStack>
      <Panel title="truncate: false (default) — wraps">
        <Banner
          color="warning"
          icon="warning-circle-outline"
          action={{ label: 'Save drafts' }}
          secondaryAction={{ label: 'Details' }}
          onClose={() => {}}>
          {LONG_TEXT}
        </Banner>
      </Panel>
      <Panel title="truncate: true — ellipsis + tooltip">
        <Banner
          color="warning"
          icon="warning-circle-outline"
          action={{ label: 'Save drafts' }}
          secondaryAction={{ label: 'Details' }}
          onClose={() => {}}
          truncate>
          {LONG_TEXT}
        </Banner>
      </Panel>
    </PanelStack>
  ),
};

/** `width` takes any CSS width; the banner fills its parent by default. */
export const Width: Story = {
  render: () => (
    <PanelStack>
      <Panel title="width: '100%' (default)">
        <Banner action={{ label: 'Button' }}>Banner Text</Banner>
      </Panel>
      <Panel title="width: 600">
        <Banner width={600} action={{ label: 'Button' }}>
          Banner Text
        </Banner>
      </Panel>
      <Panel title="width: 'fit-content'">
        <Banner width="fit-content" action={{ label: 'Button' }}>
          Banner Text
        </Banner>
      </Panel>
    </PanelStack>
  ),
};

/**
 * Below 900px of screen width the message moves to the left and the actions
 * to the right, with 16px padding. This story opens in a mobile viewport; in
 * other stories use the viewport toolbar. The banners sit straight on the
 * canvas so they get a realistic phone width.
 */
export const MobileLayout: Story = {
  name: 'Mobile layout',
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  render: () => (
    <Stack gap={12}>
      <Caption>action + close</Caption>
      <Banner action={{ label: 'Button' }} onClose={() => {}}>
        Banner Text
      </Banner>
      <Caption>action + secondaryAction + close (wraps)</Caption>
      <Banner
        action={{ label: 'Upgrade' }}
        secondaryAction={{ label: 'Compare plans' }}
        onClose={() => {}}>
        Your trial ends in 3 days
      </Banner>
      <Caption>truncate</Caption>
      <Banner action={{ label: 'Details' }} onClose={() => {}} truncate>
        Scheduled maintenance on Sunday from 02:00 to 04:00 UTC
      </Banner>
    </Stack>
  ),
};

const DismissibleBanner = () => {
  const [visible, setVisible] = useState(true);
  return visible ? (
    <Banner
      action={{ label: 'Upgrade' }}
      secondaryAction={{ label: 'Compare plans' }}
      onClose={() => setVisible(false)}>
      Your trial ends in 3 days
    </Banner>
  ) : (
    <Button size="small" variant="secondary" onClick={() => setVisible(true)}>
      Show the banner again
    </Button>
  );
};

const PageExample = () => (
  <Panel title="Top of the page, dismissible">
    <Stack gap={16}>
      <DismissibleBanner />
      <Skeleton height={28} width="40%" animation="none" />
      <SkeletonText lines={3} animation="none" />
    </Stack>
  </Panel>
);

const FormExample = () => (
  <Panel width={420} elevated title="Inside a form">
    <Stack gap={16}>
      <Banner color="error" icon="attention-circle" truncate>
        Payroll for November is locked: the period was closed by Finance
      </Banner>
      <SkeletonGroup label="Loading form">
        <SkeletonForm fields={3} />
      </SkeletonGroup>
    </Stack>
  </Panel>
);

const WidgetExample = () => (
  <Panel width={420} title="Widget">
    <Stack gap={16}>
      <Banner
        color="secondary"
        icon="info-circle-filled"
        action={{ label: 'Connect' }}>
        Calendar is not connected
      </Banner>
      <SkeletonGroup label="Loading events">
        <SkeletonListItem count={3} lines={1} chips={0} avatarSize={32} />
      </SkeletonGroup>
    </Stack>
  </Panel>
);

/** Banner in real layouts: the top of a page, a form and a widget. */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <PanelGrid minWidth={420}>
      <div style={{ gridColumn: '1 / -1' }}>
        <PageExample />
      </div>
      <FormExample />
      <WidgetExample />
    </PanelGrid>
  ),
};
