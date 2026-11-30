/**
 * `zIndexScaleV2`: fixed and portalled layers read one shared z-index scale.
 *
 * Each case renders the component with the flag off and on. Off must keep the
 * value the component had before the scale (what every app gets by default);
 * on must use the tier, so pickers and menus opened in a modal paint above it.
 */
import { ReactNode } from 'react';
import { ThemeProvider } from '@emotion/react';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import theme from '@themes/main';
import { FeatureFlag, FeatureFlagsProvider } from '@contexts/FeatureFlags';
import { Z_INDEX } from '@styles/zIndex';
import { Popover, PopoverContent, PopoverTrigger } from '@components/Popover';
import Tooltip from '@components/Tooltip';
import TooltipTrigger from '@components/TooltipTrigger';
import TooltipContent from '@components/TooltipContent';
import ModalDialog from '@components/ModalDialog';
import { DurationField } from '@components/DurationField';
import { TimePicker } from '@components/TimePicker';
import { FloatingActionButton } from '@components/FloatingActionButton';
import { Drawer, useDrawer } from '@components/Drawer';
import { StoryComponent as CollapsibleNavBarStory } from '@components/CollapsibleNavBar/stories/StoryComponent';
import { ITEMS } from '@components/CollapsibleNavBar/stories/consts';

const withFlag = (ui: ReactNode, on: boolean) => (
  <FeatureFlagsProvider flags={{ [FeatureFlag.zIndexScaleV2]: on }}>
    {ui}
  </FeatureFlagsProvider>
);

const z = (value: number) => String(value);

describe('zIndexScaleV2', () => {
  it('keeps the tiers in stacking order', () => {
    expect(Z_INDEX.sticky).toBeLessThan(Z_INDEX.fab);
    expect(Z_INDEX.fab).toBeLessThan(Z_INDEX.drawer);
    expect(Z_INDEX.drawer).toBeLessThan(Z_INDEX.modal);
    expect(Z_INDEX.modal).toBeLessThan(Z_INDEX.popover);
    expect(Z_INDEX.popover).toBeLessThan(Z_INDEX.toast);
    expect(Z_INDEX.toast).toBeLessThan(Z_INDEX.tooltip);
  });

  describe('PopoverContent', () => {
    const ui = (
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Content</PopoverContent>
      </Popover>
    );

    it('off: no z-index of its own', () => {
      render(withFlag(ui, false));
      expect(screen.getByText('Content')).not.toHaveStyleRule(
        'z-index',
        expect.anything(),
      );
    });

    it('on: the popover tier', () => {
      render(withFlag(ui, true));
      expect(screen.getByText('Content')).toHaveStyleRule(
        'z-index',
        z(Z_INDEX.popover),
      );
    });

    it('on: a theme.zIndex override wins', () => {
      render(
        <ThemeProvider theme={{ ...theme, zIndex: { popover: 4242 } }}>
          {withFlag(ui, true)}
        </ThemeProvider>,
      );
      expect(screen.getByText('Content')).toHaveStyleRule('z-index', '4242');
    });
  });

  describe.each([
    ['TimePicker', 'timepicker'] as const,
    ['DurationField', 'durationfield'] as const,
  ])('%s dropdown', (name, testId) => {
    const renderField = async (on: boolean) => {
      const user = userEvent.setup();
      render(
        withFlag(
          name === 'TimePicker' ? (
            <TimePicker name="t" label="Time" />
          ) : (
            <DurationField name="d" label="Duration" showDropdown />
          ),
          on,
        ),
      );
      await user.click(screen.getByTestId(`${testId}-input`));
      return screen.getByTestId(`${testId}-panel`).closest('[data-time-panel]')
        ?.parentElement;
    };

    it('off: 100, as before', async () => {
      expect(await renderField(false)).toHaveStyleRule('z-index', '100');
    });

    it('on: the popover tier, above a modal', async () => {
      expect(await renderField(true)).toHaveStyleRule(
        'z-index',
        z(Z_INDEX.popover),
      );
    });
  });

  describe('Tooltip', () => {
    const ui = (
      <Tooltip defaultOpen>
        <TooltipTrigger>
          <button>Trigger</button>
        </TooltipTrigger>
        <TooltipContent>Tip</TooltipContent>
      </Tooltip>
    );

    it('off: 9999', () => {
      render(withFlag(ui, false));
      expect(screen.getByText('Tip')).toHaveStyleRule('z-index', '9999');
    });

    it('on: the tooltip tier', () => {
      render(withFlag(ui, true));
      expect(screen.getByText('Tip')).toHaveStyleRule(
        'z-index',
        z(Z_INDEX.tooltip),
      );
    });
  });

  describe('ModalDialog', () => {
    it.each([
      [false, '1000'],
      [true, z(Z_INDEX.modal)],
    ])('flag %s: z-index %s', (on, expected) => {
      render(
        withFlag(
          <ModalDialog open aria-label="Dialog">
            Body
          </ModalDialog>,
          on,
        ),
      );
      const overlay = screen.getByRole('dialog').parentElement;
      expect(overlay).toHaveStyleRule('z-index', expected);
    });
  });

  describe('FloatingActionButton', () => {
    it.each([
      [false, '1000'],
      [true, z(Z_INDEX.fab)],
    ])('flag %s: z-index %s', (on, expected) => {
      render(withFlag(<FloatingActionButton aria-label="Add" />, on));
      const root = screen.getByRole('button', { name: 'Add' }).parentElement;
      expect(root).toHaveStyleRule('z-index', expected);
    });
  });

  describe('CollapsibleNavBar (inherits NavBarBase)', () => {
    it.each([
      [false, '9999'],
      [true, z(Z_INDEX.sticky)],
    ])('flag %s: z-index %s', (on, expected) => {
      const { container } = render(
        withFlag(<CollapsibleNavBarStory items={ITEMS} />, on),
      );
      expect(container.querySelector('nav')).toHaveStyleRule(
        'z-index',
        expected,
      );
    });
  });

  it('CollapsibleNavBar opened on mobile takes the drawer tier', () => {
    const { container } = render(
      withFlag(<CollapsibleNavBarStory items={ITEMS} />, true),
    );
    fireEvent.click(container.querySelector('input[type="checkbox"]')!);
    const nav = container.querySelector('nav');
    expect(nav).toHaveClass('opened');
    expect(nav).toHaveStyleRule('z-index', z(Z_INDEX.drawer));
  });

  describe('Drawer.Portal overlay', () => {
    const PortalledDrawer = () => {
      const drawer = useDrawer({ defaultOpen: true });
      return (
        <Drawer.Root store={drawer}>
          <Drawer.Portal>
            <Drawer.Overlay data-testid="overlay">
              <Drawer.Content>Drawer body</Drawer.Content>
            </Drawer.Overlay>
          </Drawer.Portal>
        </Drawer.Root>
      );
    };

    it('off: no z-index', () => {
      render(withFlag(<PortalledDrawer />, false));
      expect(screen.getByTestId('overlay')).not.toHaveStyleRule(
        'z-index',
        expect.anything(),
      );
    });

    it('on: the drawer tier', () => {
      render(withFlag(<PortalledDrawer />, true));
      expect(screen.getByTestId('overlay')).toHaveStyleRule(
        'z-index',
        z(Z_INDEX.drawer),
      );
    });
  });
});
