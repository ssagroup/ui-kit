import { HTMLAttributes } from 'react';
import { css, useTheme } from '@emotion/react';

import Icon from '@components/Icon';

/** Props of the internal {@link PicturePlaceholder}. */
export type PicturePlaceholderProps = HTMLAttributes<HTMLSpanElement> & {
  /**
   * Size of the picture icon in px.
   * @default 24
   */
  iconSize?: number;
};

/*
 * No width or height here: styles passed in through className lose to the
 * css prop, so sizing is left to the caller. Without a size the box is the
 * icon plus half its size of padding on each side.
 */
const root = (iconSize: number) => css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: ${iconSize / 2}px;
  vertical-align: middle;
`;

/**
 * Internal. The design's picture placeholder: a grey box with a white picture
 * icon, shown where an image is missing or failed to load. Size it with
 * `className` or the `css` prop. Decorative unless given an `aria-label`,
 * which also makes it `role="img"`.
 */
export const PicturePlaceholder = ({
  iconSize = 24,
  ...rest
}: PicturePlaceholderProps) => {
  const theme = useTheme();
  const labelled = rest['aria-label'] !== undefined;
  return (
    <span
      role={labelled ? 'img' : undefined}
      aria-hidden={labelled ? undefined : true}
      {...rest}
      css={[root(iconSize), { background: theme.colors.greyFocused }]}>
      <Icon name="picture" size={iconSize} color={theme.colors.white} />
    </span>
  );
};
