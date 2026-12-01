import { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { MemoryRouter } from 'react-router-dom';
import { Panel, PanelGrid, storyCanvas } from '@storybook-layout';

import Icon from '@components/Icon';

import { TextLink } from './TextLink';

const meta: Meta<typeof TextLink> = {
  title: 'Dev Playground/TextLink',
  component: TextLink,
  decorators: [
    storyCanvas,
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: { controls: { disable: true } },
};

export default meta;

type Story = StoryObj<typeof TextLink>;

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
    <div style={{ fontSize: 12, color: '#55575a' }}>{note}</div>
    <div style={{ outline: '1px dashed #f0a' }}>{children}</div>
  </Panel>
);

/** Awkward parents and unusual usage. */
export const EdgeCases: Story = {
  render: () => (
    <PanelGrid minWidth={320}>
      <Case
        title="Inline in 14px text"
        note="Sits on the text line, no line-height jump beyond the link box.">
        <p style={{ margin: 0, fontSize: 14, lineHeight: '20px' }}>
          Read the <TextLink href="#">payroll policy</TextLink> before the 25th,
          or{' '}
          <TextLink href="#" size="small" endIcon="follow-link">
            open the FAQ
          </TextLink>
          .
        </p>
      </Case>
      <Case
        title="Narrow container, long text"
        note="Text wraps, icons stay centred, the underline sits under the bottom line.">
        <div style={{ width: 160 }}>
          <TextLink href="#" startIcon="link" endIcon="carrot-right">
            A very long link text that has to wrap
          </TextLink>
        </div>
      </Case>
      <Case
        title="Flex column, stretch"
        note="A stretching column widens the links (and their focus ring) like any flex item; the underline stays under the text.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <TextLink href="#">First</TextLink>
          <TextLink href="#" color="neutral">
            Second
          </TextLink>
        </div>
      </Case>
      <Case
        title="Grid cell, align center"
        note="Centred in a 48px row like a table cell.">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            alignItems: 'center',
            height: 48,
          }}>
          <span>Invoice #1042</span>
          <TextLink to="/invoices/1042" size="small" endIcon="carrot-right">
            Open
          </TextLink>
        </div>
      </Case>
      <Case
        title="Custom colours on every content type"
        note="Named icons follow; the coloured icon node keeps purple.">
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {['blue', 'pink', '#0a7', 'rebeccapurple'].map((color) => (
            <TextLink
              key={color}
              href="#"
              color={color}
              startIcon="link"
              endIcon={<Icon name="star" size={16} color="#8b5cf6" />}>
              {color}
            </TextLink>
          ))}
        </div>
      </Case>
      <Case
        title="Style overrides"
        note="css prop wins over the kit styles: bold, no gap, red ring.">
        <TextLink
          href="#"
          endIcon="carrot-right"
          css={{
            fontWeight: 700,
            gap: 0,
            '&:focus-visible': { outlineColor: 'red' },
          }}>
          Overridden
        </TextLink>
      </Case>
      <Case
        title="No icons, all sizes, focus via Tab"
        note="Tab through: the ring hugs the text (no icon padding).">
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <TextLink href="#" size="small">
            Small
          </TextLink>
          <TextLink href="#">Medium</TextLink>
          <TextLink href="#" size="large">
            Large
          </TextLink>
        </div>
      </Case>
    </PanelGrid>
  ),
};
