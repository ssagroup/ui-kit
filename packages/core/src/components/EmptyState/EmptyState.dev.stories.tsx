import { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { Panel, PanelStack, storyCanvas } from '@storybook-layout';

import Button from '@components/Button';

import { EmptyState } from './EmptyState';

const meta: Meta<typeof EmptyState> = {
  title: 'Dev Playground/EmptyState',
  component: EmptyState,
  decorators: [storyCanvas],
  parameters: { controls: { disable: true } },
};

export default meta;

type Story = StoryObj<typeof EmptyState>;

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
    <div style={{ outline: '1px dashed #f0a' }}>{children}</div>
  </Panel>
);

const LONG =
  'Nothing matches the filters you picked. Remove some filters, widen the date range or search by a different name, then try again. Long descriptions wrap at 400px.';

/** Awkward parents and unusual usage. */
export const EdgeCases: Story = {
  render: () => (
    <PanelStack>
      <Case
        title="Narrow parent (200px)"
        note="Circle keeps its size; title and description wrap inside 200px, centred.">
        <div style={{ width: 200 }}>
          <EmptyState title="No documents uploaded yet" description={LONG} />
        </div>
      </Case>
      <Case
        title="Wide parent, long description"
        note="Description stops at 400px and stays centred under the circle.">
        <EmptyState title="No results" description={LONG} />
      </Case>
      <Case
        title="Flex row parent"
        note="Does not stretch; sits at its own width at the start of the row.">
        <div style={{ display: 'flex' }}>
          <EmptyState size="small" title="Empty" />
        </div>
      </Case>
      <Case
        title="Centred in a fixed-height block (240px)"
        note="Parent centres it; EmptyState does not grow to fill.">
        <div
          style={{
            height: 240,
            display: 'grid',
            placeItems: 'center',
          }}>
          <EmptyState size="medium" title="No data yet" />
        </div>
      </Case>
      <Case
        title="Heading title and many actions"
        note="h3 inherits title font with no margin; actions wrap, centred, 8px gap.">
        <div style={{ width: 300 }}>
          <EmptyState
            title={<h3>No invoices</h3>}
            action={
              <>
                <Button size="small" variant="primary" text="Create invoice" />
                <Button size="small" variant="secondary" text="Import" />
                <Button size="small" variant="secondary" text="Learn more" />
              </>
            }
          />
        </div>
      </Case>
      <Case
        title="Unreadable colours"
        note="CSS variable (--brand: #e11d48) and a colour name: icon in that colour, circle a pale tint via color-mix/canvas.">
        <div
          style={
            {
              display: 'flex',
              gap: 24,
              '--brand': '#e11d48',
            } as React.CSSProperties
          }>
          <EmptyState size="small" color="var(--brand)" />
          <EmptyState size="small" color="teal" />
        </div>
      </Case>
    </PanelStack>
  ),
};
