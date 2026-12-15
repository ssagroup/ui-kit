import { HTMLAttributes, ReactNode } from 'react';

import { ColorsKeys } from '@global-types/emotion';
import { IconName } from '@components/Icon/types';

/**
 * Size of a {@link Collapse}. Sets the header height (80 / 64 / 52px), the
 * title and body text, and the icon sizes.
 */
export type CollapseSize = 'small' | 'medium' | 'large';

/** Side of the header the open/close chevron sits on. */
export type CollapseArrowPosition = 'left' | 'right';

/**
 * Header fill of an open {@link Collapse}. A closed header is always white.
 *
 * - `grey`: the design's light grey (default)
 * - `white`: no fill, the header blends into the content
 * - any theme color key (e.g. `'blue6'`) or CSS color string. The title,
 *   chevron and kit icon switch to white on a dark colour.
 */
export type CollapseHeaderColor = 'grey' | 'white' | ColorsKeys | (string & {});

/** What a function passed as `actions` receives, to match the header. */
export interface CollapseActionsState {
  /** Colour of the title, kit icon and chevron right now. */
  color: string;
  /** Icon size for the current `size`: 24px, or 20px for small. */
  iconSize: number;
  /** Whether the content is shown. */
  open: boolean;
}

/** Heading level that wraps the header button. */
export type CollapseHeadingLevel = 2 | 3 | 4 | 5 | 6;

/**
 * Props of {@link Collapse}, a card with a header that shows or hides its
 * content.
 */
export interface CollapseProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'onChange'
> {
  /** Header text, or any node. Clicking it toggles the content. */
  title: ReactNode;
  /**
   * Leading icon before the title: a kit icon name, sized and coloured to
   * match, or any node, rendered as is.
   */
  icon?: IconName | ReactNode;
  /**
   * Controls on the right of the header, such as an edit button. They sit
   * outside the toggle, so clicking them does not open or close the content.
   *
   * A node keeps its own colours. Pass a function to match the header: it
   * gets the title colour (dark or white, picked for `headerColor`), the
   * icon size for `size`, and the open state.
   */
  actions?: ReactNode | ((state: CollapseActionsState) => ReactNode);
  /** The content shown when open. */
  children?: ReactNode;
  /**
   * Whether the content is shown. Passing it makes the component controlled:
   * update it from `onOpenChange`.
   */
  open?: boolean;
  /** Whether the content starts shown, when `open` is not passed. */
  defaultOpen?: boolean;
  /** Called with the new state when the header is clicked. */
  onOpenChange?: (open: boolean) => void;
  /** `small`, `medium` or `large` (default). */
  size?: CollapseSize;
  /** Chevron on the `left` of the title or the `right` of the header (default). */
  arrowPosition?: CollapseArrowPosition;
  /** Header fill when open. Defaults to `grey`. */
  headerColor?: CollapseHeaderColor;
  /** Card shadow. Defaults to `true`. */
  shadow?: boolean;
  /**
   * Keep the content in the DOM while closed (hidden and not focusable).
   * By default it is removed once the close animation ends, so closed
   * content does not render or run its effects.
   */
  keepMounted?: boolean;
  /** Level of the heading around the header button. Defaults to 3. */
  headingLevel?: CollapseHeadingLevel;
}
