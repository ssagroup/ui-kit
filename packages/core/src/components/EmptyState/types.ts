import type { HTMLAttributes, ReactNode } from 'react';

import { ColorsKeys } from '@global-types/emotion';
import { IconProps } from '@components/Icon/types';

/**
 * Size of an {@link EmptyState}: the circle is 64, 88 or 120px and the text
 * scales with it.
 */
export type EmptyStateSize = 'small' | 'medium' | 'large';

/**
 * Illustration of an {@link EmptyState}: a kit icon name, sized and coloured
 * by the component, or any node, which keeps its own size and colour.
 */
export type EmptyStateIcon = IconProps['name'] | ReactNode;

/** Props of the {@link EmptyState} component. */
export type EmptyStateProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'color' | 'title'
> & {
  /**
   * Icon in the circle: a kit icon name or any node. Pass `null` to hide the
   * circle.
   * @default 'archive'
   */
  icon?: EmptyStateIcon;
  /**
   * Size of the circle, the icon and the text.
   * @default 'large'
   */
  size?: EmptyStateSize;
  /**
   * Colour of the icon, a theme colour key or a CSS colour. The circle gets a
   * pale tint of it. By default the circle is light grey and the icon soft
   * blue, as in the design.
   */
  color?: ColorsKeys | (string & {});
  /** Short headline under the circle, e.g. "No results". */
  title?: ReactNode;
  /** One or two sentences under the title on what to do next. */
  description?: ReactNode;
  /** Buttons or links under the text, e.g. a "Clear filters" button. */
  action?: ReactNode;
};
