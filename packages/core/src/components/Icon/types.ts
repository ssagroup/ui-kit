import React from 'react';
import { iconsList } from './icons/iconsList';
import type { DeprecatedIconName } from './icons/deprecatedIconNames';

export interface SVGProps extends React.SVGProps<SVGSVGElement> {
  /** Width and height in px. Icons are square, so one value sets both. */
  size?: number;
}

export interface IconProps extends Omit<SVGProps, 'fill'> {
  /**
   * Which icon to render. Type-checked against the generated icon list, so a
   * name that does not exist is a compile error rather than a blank render.
   * Browse the set under "Design System / Icons" in Storybook.
   *
   * Renamed icons still accept their old name (e.g. `busket` → `basket`) and
   * log a one-time console warning in development.
   */
  name: keyof MapIconsType;
  /**
   * Tooltip text shown on hover. Also becomes the icon's `aria-label`.
   *
   * Opt-in: without it the icon renders as decorative, with no accessible name.
   * Supplying it wraps the icon in an extra inline-flex `span` — see the note on
   * the component about layout impact.
   */
  tooltip?: string;
}

/** A current icon name. Excludes renamed (deprecated) names. */
export type IconName = (typeof iconsList)[number];

/**
 * Every name `Icon` accepts: current names plus deprecated ones that still
 * render (see `deprecatedIconNames`). Use `keyof MapIconsType` for props that
 * take an icon name.
 */
export type MapIconsType = {
  [key in IconName | DeprecatedIconName]: React.ElementType;
};
