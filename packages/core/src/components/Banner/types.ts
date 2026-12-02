import type {
  CSSProperties,
  HTMLAttributes,
  HTMLAttributeAnchorTarget,
  MouseEventHandler,
  ReactNode,
} from 'react';

import { ColorsKeys } from '@global-types/emotion';
import { IconProps } from '@components/Icon/types';

/**
 * Background colour of a {@link Banner}.
 * - `primary`: theme blue with white text (design default)
 * - `secondary`: light grey with dark text
 * - `success` / `warning` / `error`: theme green / orange / red with white text
 * - any theme colour key (e.g. `'blueRoyal'`) or CSS colour string. The text,
 *   icon and buttons are picked automatically for contrast. CSS variables and
 *   `currentColor` can't be read, so they get dark text; pass a resolved colour.
 */
export type BannerColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | ColorsKeys
  | (string & {});

/**
 * Leading icon of a {@link Banner}: a kit icon name, sized and coloured by the
 * banner, or any node, which keeps its own size and colour.
 */
export type BannerIcon = IconProps['name'] | ReactNode;

/**
 * An action button inside a {@link Banner}. With `href` it renders a link,
 * otherwise a `<button>`.
 */
export type BannerAction = {
  /** Button text. */
  label: string;
  /** Click handler. Also runs for a link action, before it navigates. */
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  /** Turns the action into a link to this URL. */
  href?: string;
  /**
   * Link target, only with `href`. With `_blank`, `rel` is
   * `noopener noreferrer`.
   */
  target?: HTMLAttributeAnchorTarget;
};

/** Props of the {@link Banner} component. */
export type BannerProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'color'
> & {
  /** Banner message. Plain text or inline markup (bold text, links). */
  children: ReactNode;
  /**
   * Background colour: a preset, a theme colour key or a CSS colour.
   * @default 'primary'
   */
  color?: BannerColor;
  /**
   * Leading icon: a kit icon name or any node. Pass `null` to hide it.
   * @default 'check-circle'
   */
  icon?: BannerIcon;
  /** Main action, drawn as a white button. */
  action?: BannerAction;
  /** Second action, drawn as a text button after the main one. */
  secondaryAction?: BannerAction;
  /**
   * Shows a close button that calls this handler. The banner does not hide
   * itself: stop rendering it in the handler.
   */
  onClose?: () => void;
  /**
   * Accessible name of the close button.
   * @default 'Close'
   */
  closeLabel?: string;
  /**
   * Keeps the message on one line and cuts it with an ellipsis. The full
   * message shows in a tooltip on hover when it is cut. By default a long
   * message wraps and the banner grows taller.
   * @default false
   */
  truncate?: boolean;
  /**
   * Banner width, any CSS width.
   * @default '100%'
   */
  width?: CSSProperties['width'];
};
