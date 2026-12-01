import type { AnchorHTMLAttributes, ReactNode } from 'react';
import type { LinkProps as RouterLinkProps } from 'react-router-dom';
import type { Interpolation, Theme } from '@emotion/react';

import { ColorsKeys } from '@global-types/emotion';
import { IconProps } from '@components/Icon/types';

/**
 * Size of a {@link TextLink}: text 12 / 14 / 16px, icons 16 / 18 / 20px.
 */
export type TextLinkSize = 'small' | 'medium' | 'large';

/**
 * Colour of a {@link TextLink}.
 * - `primary`: theme blue (design default)
 * - `neutral`: dark grey
 * - any theme colour key (e.g. `'green'`) or CSS colour string. Hover darkens
 *   it, disabled makes it half transparent.
 */
export type TextLinkColor = 'primary' | 'neutral' | ColorsKeys | (string & {});

/**
 * Icon of a {@link TextLink}: a kit icon name, sized and coloured by the link,
 * or any node, which keeps its own size and colour.
 */
export type TextLinkIcon = IconProps['name'] | ReactNode;

/** Props shared by both kinds of {@link TextLink}. */
export type TextLinkCommonProps = {
  /** Text of the link. */
  children: ReactNode;
  /**
   * Text and icon size.
   * @default 'medium'
   */
  size?: TextLinkSize;
  /**
   * Text and named-icon colour: `primary`, `neutral`, a theme colour key or a
   * CSS colour.
   * @default 'primary'
   */
  color?: TextLinkColor;
  /** Icon before the text: a kit icon name or any node. */
  startIcon?: TextLinkIcon;
  /** Icon after the text: a kit icon name or any node. */
  endIcon?: TextLinkIcon;
  /**
   * Shows a line under the text, in the text colour at 40% strength and
   * full strength on hover and focus.
   * @default true
   */
  underline?: boolean;
  /**
   * Disables the link: it is rendered without a destination, is skipped by
   * Tab and ignores clicks.
   */
  disabled?: boolean;
  /** Custom CSS class name for the link. */
  className?: string;
  /** Emotion styles applied to the link. */
  css?: Interpolation<Theme>;
};

/** A {@link TextLink} that navigates inside the app through react-router. */
export type TextLinkRouterProps = TextLinkCommonProps &
  Omit<RouterLinkProps, 'to' | 'children' | 'color' | 'className'> & {
    /** Router destination. Renders a react-router `Link`. */
    to: RouterLinkProps['to'];
    href?: never;
  };

/** A {@link TextLink} that renders a plain anchor. */
export type TextLinkAnchorProps = TextLinkCommonProps &
  Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    'href' | 'children' | 'color' | 'className'
  > & {
    /**
     * Destination of the anchor (another site, a file, `mailto:`…). With
     * `target="_blank"`, `rel` defaults to `noopener noreferrer`.
     */
    href: string;
    to?: never;
  };

/**
 * Props of the {@link TextLink} component. Pass `to` for an in-app route or
 * `href` for a plain anchor.
 */
export type TextLinkProps = TextLinkRouterProps | TextLinkAnchorProps;
