import { forwardRef } from 'react';
import { useTheme } from '@emotion/react';

import Icon from '@components/Icon';
import { IconProps } from '@components/Icon/types';

import { EmptyStateProps } from './types';
import * as S from './styles';

/**
 * EmptyState - An icon in a tinted circle with an optional title, description
 * and action. Shows that a list, table, search or widget has nothing in it
 * yet, or that something could not be loaded, and what to do next.
 *
 * The icon is any kit icon or node. `color` paints the icon and a pale tint
 * of it fills the circle; by default the circle is light grey and the icon
 * soft blue. `size` scales the circle (64, 88 or 120px) and the text.
 *
 * EmptyState centres its content but does not fill or centre itself in its
 * parent: place it in a centred container when it should sit in the middle
 * of a page or widget.
 *
 * ### Accessibility
 * The circle and icon are decorative. The title and description are plain
 * text read in page order. EmptyState has no role: pass `role="status"` when
 * it replaces content after a user action (such as a search with no
 * results), so screen readers announce it.
 *
 * @category Feedback
 *
 * @example
 * ```tsx
 * <EmptyState
 *   icon="search"
 *   title="No results"
 *   description="Try a different search term or clear the filters."
 *   action={<Button text="Clear filters" onClick={clearFilters} />}
 * />
 * ```
 *
 * @example
 * ```tsx
 * <EmptyState icon="folder" size="small" color="green" title="No files yet" />
 * ```
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  (props, ref) => {
    const {
      icon = 'archive',
      size = 'large',
      color,
      title,
      description,
      action,
      ...rest
    } = props;
    const theme = useTheme();
    const colors = S.resolveColors(theme, color);
    const hasIcon = Boolean(icon);
    const hasText = Boolean(title || description);

    return (
      <div {...rest} ref={ref} css={S.root(size)}>
        {hasIcon && (
          <div css={S.circle(size, colors)} aria-hidden="true">
            {typeof icon === 'string' ? (
              <Icon
                name={icon as IconProps['name']}
                size={S.SIZES[size].icon}
                color="currentColor"
              />
            ) : (
              icon
            )}
          </div>
        )}
        {hasText && (
          <div css={S.text}>
            {title && <div css={S.title(theme, size)}>{title}</div>}
            {description && (
              <div css={S.description(theme, size)}>{description}</div>
            )}
          </div>
        )}
        {action && <div css={S.actions}>{action}</div>}
      </div>
    );
  },
);

EmptyState.displayName = 'EmptyState';
