import { warnDeprecatedIconName } from '@utils/deprecation';
import type { IconName } from '../types';

/**
 * Old icon names mapped to their current spelling (issue #537).
 *
 * Icons were renamed to fix typos and to match the design file's kebab-case
 * names. The old names keep rendering the same icon, with a one-time console
 * warning in development, and are removed in the next major release.
 *
 * To rename another icon: change its `ICON_NAME`, then add `old: 'new'` here.
 *
 * @example
 * ```ts
 * deprecatedIconNames.busket; // 'basket'
 * ```
 */
export const deprecatedIconNames = {
  busket: 'basket',
  addFolder: 'add-folder',
  moveFolder: 'move-folder',
  panelLeft: 'panel-left',
  panelRight: 'panel-right',
  emailOutlined: 'email-outlined',
  lockOutlined: 'lock-outlined',
  'profiles-changes': 'profile-changes',
  'carrot-up': 'caret-up',
  'carrot-down': 'caret-down',
  'carrot-left': 'caret-left',
  'carrot-right': 'caret-right',
} as const satisfies Record<string, IconName>;

/** An icon name that still works but has been renamed. */
export type DeprecatedIconName = keyof typeof deprecatedIconNames;

/**
 * Maps a deprecated icon name to its current one, warning once in development.
 * Current names pass through unchanged.
 */
export const resolveIconName = (name: IconName | DeprecatedIconName) => {
  if (!Object.prototype.hasOwnProperty.call(deprecatedIconNames, name)) {
    return name as IconName;
  }
  const replacement = deprecatedIconNames[name as DeprecatedIconName];
  warnDeprecatedIconName(name, replacement);
  return replacement;
};
