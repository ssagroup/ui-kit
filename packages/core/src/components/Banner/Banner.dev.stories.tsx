import { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { Panel, PanelStack, storyCanvas } from '@storybook-layout';

import { Banner } from './Banner';

const meta: Meta<typeof Banner> = {
  title: 'Dev Playground/Banner',
  component: Banner,
  decorators: [storyCanvas],
  parameters: { controls: { disable: true } },
};

export default meta;

type Story = StoryObj<typeof Banner>;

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

const ALL_PARTS = {
  action: { label: 'Upgrade' },
  secondaryAction: { label: 'Compare plans' },
  onClose: () => {},
};

/** Awkward parents and unusual usage. */
export const EdgeCases: Story = {
  render: () => (
    <PanelStack>
      <Case
        title="Narrow parent (320px) on a desktop screen"
        note="Desktop layout (centred, 40px padding): the message wraps, actions go under it, close stays on the right, vertically centred.">
        <div style={{ width: 320 }}>
          <Banner {...ALL_PARTS}>Your trial ends in 3 days</Banner>
        </div>
      </Case>
      <Case
        title="Narrow parent, truncate"
        note="One line: the message is cut, actions and close keep their size.">
        <div style={{ width: 420 }}>
          <Banner {...ALL_PARTS} truncate>
            Your trial ends in 3 days, upgrade to keep your data
          </Banner>
        </div>
      </Case>
      <Case
        title="Long unbroken word"
        note="Wraps inside the word rather than overflowing the banner.">
        <div style={{ width: 420 }}>
          <Banner>
            Report_payroll_2026_november_final_v3_approved_by_finance.xlsx is
            ready
          </Banner>
        </div>
      </Case>
      <Case
        title="Flex row parent, align-items: center"
        note="width 100% still fills the row; the side box keeps its size.">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 120, height: 80, background: '#dee1ec' }} />
          <Banner action={{ label: 'Button' }}>Banner Text</Banner>
        </div>
      </Case>
      <Case
        title="Grid cell (two columns)"
        note="Each banner fills its own cell.">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
          }}>
          <Banner color="success" onClose={() => {}}>
            Saved
          </Banner>
          <Banner color="error" onClose={() => {}}>
            Not saved
          </Banner>
        </div>
      </Case>
      <Case
        title="Grid cell with truncate"
        note="A cut message has a full-length min-content, so a grid item needs min-width: 0 (first cell) or the track grows past the grid (second cell, overflows).">
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr', width: 420 }}>
          <div style={{ minWidth: 0 }}>
            <Banner truncate action={{ label: 'Details' }}>
              Scheduled maintenance on Sunday from 02:00 to 04:00 UTC
            </Banner>
          </div>
        </div>
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr', width: 420 }}>
          <Banner truncate action={{ label: 'Details' }}>
            Scheduled maintenance on Sunday from 02:00 to 04:00 UTC
          </Banner>
        </div>
      </Case>
      <Case
        title="Fixed height parent (48px) with truncate"
        note="Stays exactly 48px.">
        <div style={{ height: 48 }}>
          <Banner {...ALL_PARTS} truncate>
            A very long message that would otherwise wrap onto several lines and
            push the banner past its 48px height in a narrow viewport
          </Banner>
        </div>
      </Case>
      <Case
        title="Custom colours on every part"
        note="Dark background: white text and text-button. Light: dark ones. Main action is always white.">
        <div style={{ display: 'grid', gap: 8 }}>
          <Banner color="#1f2937" {...ALL_PARTS}>
            Dark custom colour #1f2937
          </Banner>
          <Banner color="#e6f4ea" {...ALL_PARTS}>
            Light custom colour #e6f4ea
          </Banner>
          <Banner color="blueRoyal" {...ALL_PARTS}>
            Theme key blueRoyal
          </Banner>
          <Banner color="black" {...ALL_PARTS}>
            Named colour black
          </Banner>
          <Banner color="#123" {...ALL_PARTS}>
            Short hex #123
          </Banner>
          <Banner color="hsl(50 100% 75%)" {...ALL_PARTS}>
            hsl(50 100% 75%)
          </Banner>
        </div>
      </Case>
      <Case
        title="Style override and link actions"
        note="className/style reach the root; link actions open in a new tab.">
        <Banner
          style={{ borderRadius: 12 }}
          action={{
            label: 'Docs',
            href: 'https://example.com',
            target: '_blank',
          }}
          secondaryAction={{ label: 'Status page', href: '#' }}>
          Rounded via style
        </Banner>
      </Case>
    </PanelStack>
  ),
};
