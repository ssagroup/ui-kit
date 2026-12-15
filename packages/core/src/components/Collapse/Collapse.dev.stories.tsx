// Dev-only story (see "Dev-only stories" in .storybook/main.ts): Collapse in
// real consumer layouts and awkward parents, to eyeball sizing, animation and
// state after a change. Not part of the published Storybook.
import { CSSProperties, ReactNode, useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';

import Button from '@components/Button';
import { IconButton } from '@components/IconButton';
import { SkeletonForm, SkeletonText } from '@components/Skeleton';

import { Collapse } from './Collapse';

const meta: Meta = {
  title: 'Dev Playground/Collapse',
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj;

const page: CSSProperties = {
  background: '#eef1f7',
  padding: 24,
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))',
  gap: 32,
  alignItems: 'start',
};

const Case = ({
  title,
  note,
  children,
  style,
}: {
  title: string;
  note: string;
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <section>
    <h4 style={{ margin: '0 0 4px', fontSize: 14 }}>{title}</h4>
    <p style={{ margin: '0 0 12px', fontSize: 12, color: '#55575a' }}>{note}</p>
    <div style={{ outline: '1px dashed #f0a', ...style }}>{children}</div>
  </section>
);

const BODY =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse ut lectus mi. Integer dictum risus mauris, et ultricies tortor accumsan eget.';

/** PeopleOps HoursHistory: details load on first open, a failed load closes. */
const MonthRow = ({ month, fails }: { month: string; fails?: boolean }) => {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');

  // Opening an unloaded row starts the load...
  useEffect(() => {
    if (open && state === 'idle') setState('loading');
  }, [open, state]);

  // ...which fails (closing the row, so the next open retries) or succeeds.
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = setTimeout(() => {
      if (fails) {
        setState('idle');
        setOpen(false);
      } else {
        setState('done');
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [state, fails]);

  return (
    <Collapse
      title={
        <span style={{ display: 'flex', gap: 12 }}>
          {month}
          <span style={{ marginLeft: 'auto', fontWeight: 500 }}>168:00 h</span>
        </span>
      }
      size="small"
      headerColor="white"
      shadow={false}
      open={open}
      onOpenChange={setOpen}>
      {state === 'done' ? (
        <div style={{ display: 'grid', gap: 8 }}>
          <div>Worked hours: 160:00</div>
          <div>Leave: 8:00</div>
          <strong>Total: 168:00</strong>
        </div>
      ) : (
        <SkeletonText lines={3} />
      )}
    </Collapse>
  );
};

export const ConsumerCases: Story = {
  name: 'Consumer cases',
  render: () => (
    <div style={page}>
      <Case
        title="PeopleOps ConfigurationPage"
        note="Two large sections, both open by default, form fields inside; focus rings of inputs must not be clipped.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {['Working time', 'Leave policy'].map((title) => (
            <Collapse
              key={title}
              title={title}
              icon="settings"
              defaultOpen
              actions={<Button variant="secondary" size="small" text="Edit" />}>
              <div style={{ display: 'grid', gap: 12 }}>
                <input placeholder="Focus me: ring must show fully" />
                <SkeletonForm fields={4} columns={2} />
              </div>
            </Collapse>
          ))}
        </div>
      </Case>
      <Case
        title="PeopleOps HoursHistory"
        note="Small white rows, 12px gap. Opening loads for 0.8s; the second row's load fails and it closes itself, re-opening retries.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <MonthRow month="December 2026" />
          <MonthRow month="November 2026 (fails)" fails />
          <MonthRow month="October 2026" />
        </div>
      </Case>
      <Case
        title="TableFilters-like sidebar"
        note="Small, chevron left, no shadow, independent sections with checkbox lists.">
        <div style={{ width: 280, display: 'flex', flexDirection: 'column' }}>
          {['Status', 'Department', 'Location'].map((title, i) => (
            <Collapse
              key={title}
              title={title}
              size="small"
              arrowPosition="left"
              headerColor="white"
              shadow={false}
              defaultOpen={i === 0}>
              {['Active', 'On leave', 'Archived'].map((v) => (
                <label key={v} style={{ display: 'block' }}>
                  <input type="checkbox" /> {v}
                </label>
              ))}
            </Collapse>
          ))}
        </div>
      </Case>
      <Case
        title="Overhanging content"
        note="An absolutely-positioned badge sticks out of the open body; visible once open, clipped only while animating.">
        <Collapse title="Overhang" defaultOpen>
          <div style={{ position: 'relative' }}>
            {BODY}
            <span
              style={{
                position: 'absolute',
                right: -30,
                bottom: -30,
                background: '#de4f4f',
                color: '#fff',
                borderRadius: 8,
                padding: '2px 8px',
              }}>
              badge
            </span>
          </div>
        </Collapse>
      </Case>
    </div>
  ),
};

export const AwkwardParents: Story = {
  name: 'Awkward parents',
  render: () => (
    <div style={page}>
      <Case
        title="Flex row, align-items center"
        note="Each card should fill its share of the row, not shrink to the title.">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Collapse title="Left">{BODY}</Collapse>
          <Collapse title="Right">{BODY}</Collapse>
        </div>
      </Case>
      <Case
        title="Narrow container (240px)"
        note="A long title wraps; actions and chevron stay on the right, unsquashed.">
        <div style={{ width: 240 }}>
          <Collapse
            size="small"
            title="A very long section title that must wrap onto several lines"
            icon="calendar"
            actions={({ color }) => (
              <IconButton
                icon="edit"
                aria-label="Edit"
                transparent
                styles={{ iconColor: color }}
              />
            )}>
            {BODY}
          </Collapse>
        </div>
      </Case>
      <Case
        title="No gap between cards"
        note="Cards touch; shadows overlap but corners and headers stay intact.">
        <div>
          <Collapse title="First" defaultOpen>
            {BODY}
          </Collapse>
          <Collapse title="Second">{BODY}</Collapse>
        </div>
      </Case>
      <Case
        title="Fixed-height parent (200px)"
        note="Opening grows past the parent; the parent's overflow decides what shows.">
        <div style={{ height: 200, overflow: 'auto' }}>
          <Collapse title="Scroll me" defaultOpen>
            {BODY} {BODY} {BODY}
          </Collapse>
        </div>
      </Case>
      <Case
        title="Custom colours on every content type"
        note="Dark fill: title, kit icon, chevron and the function action's icon turn white; the node icon and the node action (Edit button) keep their own colours.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Collapse
            title="Dark fill"
            icon="settings"
            headerColor="#2b2d31"
            actions={({ color }) => (
              <>
                <IconButton
                  icon="bin"
                  aria-label="Delete"
                  transparent
                  styles={{ iconColor: color }}
                />
                <Button variant="secondary" size="small" text="Edit" />
              </>
            )}
            defaultOpen>
            {BODY}
          </Collapse>
          <Collapse
            title="Light theme key"
            icon={<span style={{ color: '#4178e1' }}>●</span>}
            headerColor="blue12"
            defaultOpen>
            {BODY}
          </Collapse>
        </div>
      </Case>
      <Case
        title="Style override via className / style"
        note="HoursHistory look: 12px radius, tighter padding. The root accepts style overrides.">
        <Collapse
          title="Overridden"
          size="small"
          shadow={false}
          headerColor="white"
          style={{ borderRadius: 12 }}>
          {BODY}
        </Collapse>
      </Case>
    </div>
  ),
};
