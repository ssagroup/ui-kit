import theme from '@themes/main';
import { getZIndex, Z_INDEX } from './zIndex';

describe('zIndex scale', () => {
  it('orders each tier above the ones it can be opened from', () => {
    expect(Z_INDEX.sticky).toBeLessThan(Z_INDEX.fab);
    expect(Z_INDEX.fab).toBeLessThan(Z_INDEX.drawer);
    expect(Z_INDEX.drawer).toBeLessThan(Z_INDEX.modal);
    expect(Z_INDEX.modal).toBeLessThan(Z_INDEX.popover);
    expect(Z_INDEX.popover).toBeLessThan(Z_INDEX.toast);
    expect(Z_INDEX.toast).toBeLessThan(Z_INDEX.tooltip);
  });

  it('ships the defaults on the main theme', () => {
    expect(theme.zIndex).toEqual(Z_INDEX);
  });

  it('reads a tier from the theme, falling back per tier', () => {
    const custom = { ...theme, zIndex: { modal: 5000 } };
    expect(getZIndex(custom, 'modal')).toBe(5000);
    expect(getZIndex(custom, 'popover')).toBe(Z_INDEX.popover);
  });

  it('falls back to the defaults without a theme scale', () => {
    expect(getZIndex({ ...theme, zIndex: undefined }, 'tooltip')).toBe(
      Z_INDEX.tooltip,
    );
    expect(getZIndex(undefined, 'drawer')).toBe(Z_INDEX.drawer);
  });
});
