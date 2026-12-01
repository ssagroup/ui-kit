import { forwardRef } from 'react';
import { useTheme } from '@emotion/react';
import { Link as RouterLink } from 'react-router-dom';

import Icon from '@components/Icon';
import { IconProps } from '@components/Icon/types';

import { TextLinkIcon, TextLinkProps, TextLinkSize } from './types';
import * as S from './styles';

/** react-router `Link` props that must not reach a plain `<a>`. */
const ROUTER_ONLY_PROPS = [
  'to',
  'replace',
  'state',
  'reloadDocument',
  'preventScrollReset',
  'relative',
  'viewTransition',
  'unstable_viewTransition',
  'discover',
  'prefetch',
] as const;

const renderIcon = (icon: TextLinkIcon, size: TextLinkSize) =>
  typeof icon === 'string' ? (
    <span css={S.icon} data-text-link-part="" aria-hidden="true">
      <Icon
        name={icon as IconProps['name']}
        size={S.SIZES[size].iconSize}
        color="currentColor"
      />
    </span>
  ) : (
    <span css={S.icon}>{icon}</span>
  );

/**
 * TextLink - A text link with optional start and end icons.
 *
 * Pass `to` to navigate inside the app (renders a react-router `Link`, so it
 * needs a router above it), or `href` for a plain `<a>` to another site, a
 * file or `mailto:`. With `target="_blank"`, `rel` defaults to
 * `noopener noreferrer`.
 *
 * `size` sets text and icon size, `color` takes `primary` (default),
 * `neutral`, a theme colour key or a CSS colour. Icons passed by name follow
 * the link colour, including on hover; icons passed as nodes keep their own.
 * The underline (text colour, softened until hover or focus) can be turned
 * off with `underline={false}`.
 *
 * ### Accessibility
 * The text is the link's accessible name; named icons are hidden from
 * assistive tech. Keyboard focus shows a blue ring. A disabled link has no
 * destination, is skipped by Tab and is announced as a disabled link.
 *
 * @category Navigation
 *
 * @example
 * ```tsx
 * <TextLink to="/settings" endIcon="carrot-right">Settings</TextLink>
 * ```
 *
 * @example
 * ```tsx
 * <TextLink href="https://example.com" target="_blank" color="neutral">
 *   Docs
 * </TextLink>
 * ```
 */
export const TextLink = forwardRef<HTMLAnchorElement, TextLinkProps>(
  (props, ref) => {
    const {
      children,
      size = 'medium',
      color = 'primary',
      startIcon,
      endIcon,
      underline = true,
      disabled = false,
      ...rest
    } = props;
    const theme = useTheme();
    const colors = S.resolveColors(theme, color);

    const content = (
      <>
        {startIcon !== undefined &&
          startIcon !== null &&
          renderIcon(startIcon, size)}
        <span
          css={S.text(size, underline)}
          data-text-link-part=""
          data-text-link-text="">
          {children}
        </span>
        {endIcon !== undefined && endIcon !== null && renderIcon(endIcon, size)}
      </>
    );

    const rootCss = S.root(theme, size, colors, disabled);

    if (disabled) {
      const anchorProps: Record<string, unknown> = { ...rest };
      for (const key of [
        ...ROUTER_ONLY_PROPS,
        'href',
        'target',
        'rel',
        'download',
        'onClick',
      ]) {
        delete anchorProps[key];
      }
      return (
        <a
          {...anchorProps}
          ref={ref}
          role="link"
          aria-disabled="true"
          css={rootCss}>
          {content}
        </a>
      );
    }

    if (rest.to !== undefined) {
      const { to, ...routerProps } = rest;
      return (
        <RouterLink {...routerProps} ref={ref} to={to} css={rootCss}>
          {content}
        </RouterLink>
      );
    }

    const { href, target, rel, ...anchorProps } = rest;
    return (
      <a
        {...anchorProps}
        ref={ref}
        href={href}
        target={target}
        rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
        css={rootCss}>
        {content}
      </a>
    );
  },
);

TextLink.displayName = 'TextLink';
