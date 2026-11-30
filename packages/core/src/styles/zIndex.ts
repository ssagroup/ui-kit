import type { Theme } from '@emotion/react';

/**
 * Page-level stacking order shared by every kit layer that competes with the
 * rest of the page — anything fixed or portalled to `<body>`.
 *
 * A portalled surface stacks against the whole document, not against the
 * component it was opened from, so a dropdown opened inside a modal has to
 * outrank the modal itself. Keeping every layer on one scale is what makes
 * that hold: each tier sits above the ones it can be opened from.
 *
 * Stacking inside a single component (Checkbox layers, sticky table cells,
 * an inline options list above its trigger) is local and stays out of here.
 *
 * Override any entry through `theme.zIndex` to slot the kit between an app's
 * own layers; unset entries fall back to these values.
 */
export const Z_INDEX = {
  /** Fixed or sticky page chrome: NavBar. */
  sticky: 100,
  /** FloatingActionButton, pinned to a screen corner. */
  fab: 1050,
  /** Drawer rendered through `Drawer.Portal`. */
  drawer: 1200,
  /** Modal dialogs and fullscreen views (ModalDialog, Carousel, charts). */
  modal: 1300,
  /** Portalled dropdowns, menus and picker panels (`PopoverContent`). */
  popover: 1400,
  /** Notification, Alert and Toast stacks. */
  toast: 1500,
  /** Tooltips — above everything they can be triggered from. */
  tooltip: 1600,
} as const;

/** A tier of the shared stacking scale. */
export type ZIndexLayer = keyof typeof Z_INDEX;

/** Shape of `theme.zIndex`: any subset of the tiers, overriding the defaults. */
export type ZIndexScale = Partial<Record<ZIndexLayer, number>>;

/**
 * Resolves a tier of the stacking scale from the theme, falling back to the
 * kit default when the theme does not set it (or no theme is provided).
 *
 * @example
 * ```tsx
 * const theme = useTheme();
 * <div css={{ position: 'fixed', zIndex: getZIndex(theme, 'modal') }} />
 * ```
 */
export const getZIndex = (theme: Theme | undefined, layer: ZIndexLayer) =>
  theme?.zIndex?.[layer] ?? Z_INDEX[layer];

/**
 * Kit-internal: the z-index a component renders with, honouring the
 * `zIndexScaleV2` flag. Flag on, the shared tier; flag off, the value the
 * component had before the scale existed (`undefined` meaning none at all),
 * so apps that have not opted in render exactly as before.
 *
 * @internal
 */
export const resolveZIndex = <Legacy extends number | undefined>(
  theme: Theme | undefined,
  layer: ZIndexLayer,
  scaleV2: boolean,
  legacy: Legacy,
): number | Legacy => (scaleV2 ? getZIndex(theme, layer) : legacy);
