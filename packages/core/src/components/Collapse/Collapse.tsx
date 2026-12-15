import { forwardRef, useEffect, useId, useState } from 'react';
import { useTheme } from '@emotion/react';
import { useControllableState } from '@ssa-ui-kit/hooks';

import Icon from '@components/Icon';
import { IconName } from '@components/Icon/types';

import { CollapseProps } from './types';
import * as S from './styles';

/**
 * Collapse - A card with a header that shows or hides its content.
 *
 * Stack several for an accordion-style list; spacing between them is the
 * parent's `gap` (24px in the design). Each Collapse owns its own state, or
 * pass `open` and `onOpenChange` to control it, for example to keep only one
 * open at a time or to close one from code.
 *
 * ### Look
 * `size` is `large` (default), `medium` or `small`. The chevron sits on the
 * `right` of the header (default) or on the `left` of the title.
 * `headerColor` fills the header while open: `grey` (default), `white`, or
 * any theme color key or CSS colour, with the title switching to white on a
 * dark fill. `shadow` (default `true`) lifts the card off the page.
 *
 * ### Header
 * `title` takes any node, `icon` a kit icon name or a node, and `actions` any
 * controls. The actions sit outside the toggle, so they never open or close
 * the card, while a click anywhere else on the header does. Pass `actions` as
 * a function to get the header's current colour and icon size, so icon
 * buttons follow `headerColor` like the title does.
 *
 * ### Content
 * Opening and closing animates the height (off with reduced motion). Closed
 * content is removed once the animation ends; pass `keepMounted` to keep it
 * in the DOM, hidden and out of the tab order.
 *
 * ### Accessibility
 * Follows the WAI-ARIA disclosure pattern: the header is a button inside a
 * heading (`headingLevel`, default 3) with `aria-expanded` and
 * `aria-controls`, and the content is a `region` labelled by it.
 *
 * @category Components
 * @subcategory Layout
 * @example
 * ```tsx
 * <Collapse title="General" icon="settings" defaultOpen>
 *   Settings content
 * </Collapse>
 * ```
 *
 * @example
 * ```tsx
 * <Collapse
 *   title="Billing"
 *   size="small"
 *   headerColor="white"
 *   shadow={false}
 *   open={open}
 *   onOpenChange={setOpen}
 *   actions={({ color }) => (
 *     <IconButton
 *       icon="edit"
 *       aria-label="Edit"
 *       transparent
 *       styles={{ iconColor: color }}
 *     />
 *   )}>
 *   Billing content
 * </Collapse>
 * ```
 */
export const Collapse = forwardRef<HTMLDivElement, CollapseProps>(
  function Collapse(props, ref) {
    const {
      title,
      icon,
      actions,
      children,
      open: openProp,
      defaultOpen,
      onOpenChange,
      size = 'large',
      arrowPosition = 'right',
      headerColor = 'grey',
      shadow = true,
      keepMounted = false,
      headingLevel = 3,
      ...rest
    } = props;
    const theme = useTheme();
    const baseId = useId();
    const toggleId = `${baseId}-toggle`;
    const panelId = `${baseId}-panel`;

    const [openValue, setOpen] = useControllableState<boolean>({
      controlled: 'open' in props,
      value: openProp,
      defaultValue: defaultOpen,
      finalValue: false,
      onChange: onOpenChange,
    });
    const isOpen = Boolean(openValue);

    // True while the height animates. Keeps closing content mounted until it
    // has slid shut, and clips it on the way.
    //
    // Set during render, not in an effect: an effect runs after the commit in
    // which isOpen turned false, so that commit would unmount the content and
    // the effect would remount it, resetting its state.
    const [animating, setAnimating] = useState(false);
    const [previousOpen, setPreviousOpen] = useState(isOpen);
    if (previousOpen !== isOpen) {
      setPreviousOpen(isOpen);
      setAnimating(true);
    }
    // Ends the animation; restarts the wait when toggled again mid-way.
    useEffect(() => {
      if (!animating) {
        return;
      }
      const timer = setTimeout(() => setAnimating(false), S.DURATION);
      return () => clearTimeout(timer);
    }, [animating, isOpen]);

    const colors = S.resolveHeaderColors(theme, headerColor);
    const { iconSize } = S.SIZES[size];
    const foreground = isOpen
      ? colors.foreground
      : (theme.colors.greyDarker as string);
    const Heading = `h${headingLevel}` as const;

    const chevron = (
      <span css={S.chevron} aria-hidden="true" data-collapse-chevron="">
        <Icon
          name={isOpen ? 'caret-up' : 'caret-down'}
          size={iconSize}
          color={foreground}
        />
      </span>
    );

    const iconNode =
      typeof icon === 'string' ? (
        <Icon name={icon as IconName} size={iconSize} color={foreground} />
      ) : (
        icon
      );
    const hasIcon =
      iconNode !== undefined && iconNode !== null && iconNode !== false;

    const actionsNode =
      typeof actions === 'function'
        ? actions({ color: foreground, iconSize, open: isOpen })
        : actions;
    const hasActions =
      actionsNode !== undefined &&
      actionsNode !== null &&
      actionsNode !== false;

    const showContent = isOpen || animating || keepMounted;

    return (
      <div {...rest} ref={ref} css={S.root(theme, shadow)}>
        <div css={S.header(size, isOpen, colors, theme)}>
          <Heading css={S.heading}>
            <button
              type="button"
              id={toggleId}
              css={S.toggle}
              aria-expanded={isOpen}
              aria-controls={panelId}
              data-collapse-toggle=""
              onClick={() => setOpen(!isOpen)}>
              {arrowPosition === 'left' && chevron}
              {hasIcon && (
                <span css={S.iconSlot} data-collapse-icon="">
                  {iconNode}
                </span>
              )}
              <span css={S.title}>{title}</span>
            </button>
          </Heading>
          {hasActions && (
            <div css={S.actions} data-collapse-actions="">
              {actionsNode}
            </div>
          )}
          {arrowPosition === 'right' && chevron}
        </div>
        <div css={S.panel(isOpen)}>
          <div
            id={panelId}
            role="region"
            aria-labelledby={toggleId}
            css={S.panelInner(!isOpen || animating)}
            inert={!isOpen}>
            {showContent && <div css={S.body(size)}>{children}</div>}
          </div>
        </div>
      </div>
    );
  },
);
