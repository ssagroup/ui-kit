// Dev-only story (see "Dev-only stories" in .storybook/main.ts): every kit
// field that opens a portalled panel, placed inside a Modal and a portalled
// Drawer, to eyeball that each panel paints above the layer it opened from
// (the shared z-index scale, styles/zIndex.ts). Not part of the published
// Storybook.
import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import {
  Button,
  DatePicker,
  DateRangePicker,
  Dropdown,
  DropdownOption,
  DurationField,
  FloatingActionButton,
  Modal,
  ModalContent,
  ModalDismissButton,
  TimePicker,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Typeahead,
  TypeaheadOption,
} from '@components';
import { Drawer, useDrawer } from '@components/Drawer';

const meta: Meta = {
  title: 'Dev Playground/Overlay stacking',
  parameters: {
    layout: 'fullscreen',
    // The scale ships behind zIndexScaleV2. Switch the flag toolbar to "off"
    // to see the old values (pickers behind the modal).
    featureFlags: { zIndexScaleV2: true },
    // The docs canvas wraps inline stories in a transformed zoom element,
    // which turns position: fixed into "fixed to the story block" — the
    // modal would spill over the docs page instead of covering a viewport.
    // An iframe per story gives each one a real viewport.
    docs: { story: { inline: false, iframeHeight: 720 } },
  },
};
export default meta;

/** The PeopleOps "Add time log" shape: a form of pickers in a dialog. */
const Fields = () => {
  const methods = useForm();
  return (
    <FormProvider {...methods}>
      <div
        css={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16,
          alignItems: 'start',
          // Some fields render label and control as siblings; keep each in
          // one cell.
          '& > div': { display: 'flex', flexDirection: 'column' },
        }}>
        <div>
          <TimePicker name="start" label="TimePicker" />
        </div>
        <div>
          <DurationField name="duration" label="DurationField" showDropdown />
        </div>
        <div>
          <DatePicker name="date" label="DatePicker" />
        </div>
        <div>
          <DateRangePicker
            name="range"
            label="DateRangePicker"
            showStatusArea={false}
          />
        </div>
        <div>
          <Typeahead width="100%" label="Typeahead" placeholder="Search">
            <TypeaheadOption value="a" label="Option A">
              Option A
            </TypeaheadOption>
            <TypeaheadOption value="b" label="Option B">
              Option B
            </TypeaheadOption>
          </Typeahead>
        </div>
        <div>
          <Dropdown width="100%" label="Dropdown (inline list)">
            <DropdownOption value="a">Option A</DropdownOption>
            <DropdownOption value="b">Option B</DropdownOption>
          </Dropdown>
        </div>
        <div>
          <Tooltip enableHover>
            <TooltipTrigger>
              <Button variant="secondary">Hover for tooltip</Button>
            </TooltipTrigger>
            <TooltipContent>Tooltip above the dialog</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </FormProvider>
  );
};

/** Pickers inside a kit Modal (z-index modal tier) — the reported bug. */
export const InsideModal: StoryObj = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div css={{ padding: 24 }}>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal open={open} onOpenChange={setOpen}>
          <ModalContent
            aria-label="Overlay stacking"
            css={{ maxWidth: 640, gap: 16 }}>
            <Fields />
            <ModalDismissButton>
              <Button variant="tertiary">Close</Button>
            </ModalDismissButton>
          </ModalContent>
        </Modal>
        <FloatingActionButton icon="plus" aria-label="FAB below the modal" />
      </div>
    );
  },
};

/** The same fields inside a Drawer rendered through Drawer.Portal. */
export const InsidePortalledDrawer: StoryObj = {
  render: () => {
    const drawer = useDrawer({ defaultOpen: true, position: 'right' });
    return (
      <div css={{ padding: 24 }}>
        <Button {...drawer.interactions.getReferenceProps()}>
          {drawer.open ? 'Close drawer' : 'Open drawer'}
        </Button>
        <Drawer.Root store={drawer}>
          <Drawer.Portal>
            <Drawer.Overlay>
              <Drawer.Content css={{ width: 560, padding: 24 }}>
                <Fields />
              </Drawer.Content>
            </Drawer.Overlay>
          </Drawer.Portal>
        </Drawer.Root>
        <FloatingActionButton icon="plus" aria-label="FAB below the drawer" />
      </div>
    );
  },
};
