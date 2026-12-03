import type { Meta, StoryObj } from '@storybook/react-webpack5';
import {
  Caption,
  Panel,
  PanelGrid,
  PanelRow,
  storyCanvas,
} from '@storybook-layout';

import Button from '@components/Button';
import Icon from '@components/Icon';
import { WidgetCard } from '@components/WidgetCard';
import { SkeletonListItem, SkeletonText } from '@components/Skeleton';

import { EmptyState } from './EmptyState';
import { EmptyStateSize } from './types';

/** Props shown in the controls tables of the stories and the docs page. */
export const DOCUMENTED_EMPTY_STATE_PROPS = [
  'icon',
  'size',
  'color',
  'title',
  'description',
  'action',
];

const SIZES: EmptyStateSize[] = ['small', 'medium', 'large'];

/** Kit icons that cover the design's illustrations. */
const ICONS = [
  'archive',
  'search',
  'folder',
  'file-mark',
  'picture',
  'link',
  'email',
  'user',
] as const;

const meta: Meta<typeof EmptyState> = {
  title: 'Components/EmptyState',
  component: EmptyState,
  excludeStories: ['DOCUMENTED_EMPTY_STATE_PROPS'],
  decorators: [storyCanvas],
  parameters: { controls: { include: DOCUMENTED_EMPTY_STATE_PROPS } },
  args: {
    icon: 'archive',
    size: 'large',
    title: 'Nothing here yet',
    description: 'Items you add will show up here.',
  },
  argTypes: {
    icon: { control: 'select', options: [...ICONS, null] },
    size: { control: 'inline-radio', options: SIZES },
    color: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    action: { control: false },
  },
};

export default meta;

type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  render: (args) => (
    <Panel width={480}>
      <EmptyState {...args} />
    </Panel>
  ),
};

/** The three sizes, with and without text. */
export const Sizes: Story = {
  render: () => (
    <PanelGrid minWidth={260}>
      {SIZES.map((size) => (
        <Panel
          key={size}
          title={`size: ${size}${size === 'large' ? ' (default)' : ''}`}>
          <div style={{ display: 'grid', gap: 32 }}>
            <EmptyState
              size={size}
              icon="search"
              title="No results"
              description="Try a different search term."
            />
            <EmptyState size={size} icon="search" />
          </div>
        </Panel>
      ))}
    </PanelGrid>
  ),
};

/** Every part on its own, then all together. */
export const Content: Story = {
  render: () => (
    <PanelGrid minWidth={260}>
      <Panel title="icon only">
        <EmptyState />
      </Panel>
      <Panel title="icon + title">
        <EmptyState title="Nothing here yet" />
      </Panel>
      <Panel title="icon + title + description">
        <EmptyState
          title="Nothing here yet"
          description="Items you add will show up here."
        />
      </Panel>
      <Panel title="all parts">
        <EmptyState
          title="Nothing here yet"
          description="Items you add will show up here."
          action={<Button size="small" variant="primary" text="Add item" />}
        />
      </Panel>
      <Panel title="no icon (icon={null})">
        <EmptyState
          icon={null}
          title="Nothing here yet"
          description="Items you add will show up here."
        />
      </Panel>
      <Panel title="node icon (keeps its own size and colour)">
        <EmptyState
          icon={<Icon name="email" size={40} color="#4178e1" />}
          title="Check your inbox"
        />
      </Panel>
    </PanelGrid>
  ),
};

/** Kit icons that stand in for the design's illustrations. */
export const Icons: Story = {
  render: () => (
    <Panel title="icon: kit icon name">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
        {ICONS.map((name) => (
          <div key={name} style={{ display: 'grid', gap: 8 }}>
            <EmptyState icon={name} size="medium" />
            <Caption style={{ textAlign: 'center' }}>{name}</Caption>
          </div>
        ))}
      </div>
    </Panel>
  ),
};

/** The default colours, a theme key and a CSS colour. */
export const Colors: Story = {
  render: () => (
    <PanelGrid minWidth={240}>
      {[
        { label: 'default', color: undefined },
        { label: 'theme key: blue', color: 'blue' },
        { label: 'theme key: green', color: 'green' },
        { label: 'theme key: red', color: 'red' },
        { label: 'CSS colour: #8b5cf6', color: '#8b5cf6' },
      ].map(({ label, color }) => (
        <Panel key={label} title={label}>
          <EmptyState color={color} icon="link" title="Link expired" />
        </Panel>
      ))}
    </PanelGrid>
  ),
};

/** EmptyState in the layouts it is made for. */
export const ExamplesWithContent: Story = {
  name: 'Example with content',
  render: () => (
    <PanelRow>
      <Panel width={420} title="Search with no results">
        <SkeletonText lines={1} />
        <div style={{ padding: '32px 0' }}>
          <EmptyState
            role="status"
            icon="search"
            size="medium"
            title="No people match “Jonh”"
            description="Check the spelling or try a different name."
            action={<Button size="small" variant="secondary" text="Clear" />}
          />
        </div>
      </Panel>
      <div style={{ width: 360 }}>
        <Caption>Empty widget</Caption>
        <WidgetCard title="Recent documents">
          <div style={{ width: '100%', padding: '24px 0' }}>
            <EmptyState
              icon="file-mark"
              size="small"
              title="No documents yet"
            />
          </div>
        </WidgetCard>
      </div>
      <Panel width={420} title="Empty list next to a loaded one">
        <SkeletonListItem />
        <SkeletonListItem />
        <div style={{ padding: '24px 0 8px' }}>
          <EmptyState
            icon="user"
            size="small"
            color="green"
            title="No pending invites"
            description="Everyone you invited has joined."
          />
        </div>
      </Panel>
      <Panel width={520} title="Page that failed to load">
        <div style={{ padding: '48px 0' }}>
          <EmptyState
            icon="link"
            color="red"
            title="We couldn't load this page"
            description="Check your connection and try again."
            action={
              <>
                <Button size="small" variant="primary" text="Try again" />
                <Button size="small" variant="secondary" text="Go back" />
              </>
            }
          />
        </div>
      </Panel>
    </PanelRow>
  ),
};
