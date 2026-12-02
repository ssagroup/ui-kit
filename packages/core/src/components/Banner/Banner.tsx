import { forwardRef, useRef, useState } from 'react';
import { useTheme } from '@emotion/react';

import Icon from '@components/Icon';
import { IconProps } from '@components/Icon/types';
import Tooltip from '@components/Tooltip';
import TooltipTrigger from '@components/TooltipTrigger';
import TooltipContent from '@components/TooltipContent';

import { BannerAction, BannerProps } from './types';
import * as S from './styles';

/** Same hover delay and width as the cut-off labels of Dropdown and Typeahead. */
const TOOLTIP_DELAY = 1000;
const TOOLTIP_MAX_WIDTH = 320;

const ActionButton = ({
  action,
  kind,
  colors,
}: {
  action: BannerAction;
  kind: 'main' | 'secondary';
  colors: S.ColorTokens;
}) => {
  const theme = useTheme();
  const { label, onClick, href, target } = action;
  const style = S.actionButton(theme, colors, kind);

  return href === undefined ? (
    <button type="button" css={style} onClick={onClick}>
      {label}
    </button>
  ) : (
    <a
      href={href}
      target={target}
      rel={target === '_blank' ? 'noopener noreferrer' : undefined}
      css={style}
      onClick={onClick}>
      {label}
    </a>
  );
};

/**
 * Banner - A full-width strip that tells users about something important on
 * the page, such as a trial ending or scheduled maintenance.
 *
 * Banner is a static part of the layout, not a notification: it does not
 * float, animate or announce itself. Place it where it should appear (usually
 * at the top of the page) and stop rendering it when it is no longer needed.
 *
 * `color` takes a preset (`primary`, `secondary`, `success`, `warning`,
 * `error`), a theme colour key or a CSS colour; text and buttons on a custom
 * colour are picked for contrast. Up to two actions sit after the message,
 * and `onClose` adds a close button on the right.
 *
 * A long message wraps and the banner grows taller. With `truncate` it stays
 * on one line, is cut with an ellipsis and shows in full in a tooltip; the
 * actions move under it only when less than 120px would be left for it.
 *
 * Below 900px the message moves to the left and the actions to the right.
 *
 * ### Accessibility
 * The banner has no role, so screen readers read it in page order without
 * interrupting. Pass `role="region"` with an `aria-label` to make it a
 * landmark. The icon is decorative. The close button is named by
 * `closeLabel`. A cut-off message stays complete for screen readers.
 *
 * @category Feedback
 *
 * @example
 * ```tsx
 * <Banner
 *   action={{ label: 'Upgrade', href: '/billing' }}
 *   onClose={() => setVisible(false)}>
 *   Your trial ends in 3 days
 * </Banner>
 * ```
 *
 * @example
 * ```tsx
 * <Banner color="warning" icon="warning-circle-outline" truncate>
 *   Scheduled maintenance on Sunday from 02:00 to 04:00 UTC
 * </Banner>
 * ```
 */
export const Banner = forwardRef<HTMLDivElement, BannerProps>((props, ref) => {
  const {
    children,
    color = 'primary',
    icon = 'check-circle',
    action,
    secondaryAction,
    onClose,
    closeLabel = 'Close',
    truncate = false,
    width = '100%',
    ...rest
  } = props;
  const theme = useTheme();
  const colors = S.resolveColors(theme, color);
  const textRef = useRef<HTMLSpanElement>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);

  const text = (
    <span ref={textRef} css={S.text(truncate)} data-banner-part="">
      {children}
    </span>
  );

  return (
    <div {...rest} ref={ref} css={S.root(theme, colors, width)}>
      {onClose && <span css={S.closeSpacer(theme)} aria-hidden="true" />}
      <div css={S.content(theme)} data-banner-part="">
        <div css={S.message(truncate)} data-banner-part="">
          {icon !== undefined &&
            icon !== null &&
            icon !== false &&
            (typeof icon === 'string' ? (
              <span css={S.icon} data-banner-part="" aria-hidden="true">
                <Icon
                  name={icon as IconProps['name']}
                  size={S.ICON_SIZE}
                  color="currentColor"
                />
              </span>
            ) : (
              <span css={S.icon}>{icon}</span>
            ))}
          {truncate ? (
            <Tooltip
              enableHover
              enableClick={false}
              size="medium"
              color="white"
              placement="bottom"
              hoverOpenDelay={TOOLTIP_DELAY}
              open={tooltipOpen}
              onOpenChange={(open) => {
                // Only a message that is actually cut gets the tooltip.
                const el = textRef.current;
                setTooltipOpen(open && !!el && el.scrollWidth > el.clientWidth);
              }}>
              {/* TooltipTrigger replaces its child's ref, so it wraps the measured text. */}
              <TooltipTrigger>
                <span css={S.truncateTrigger} data-banner-part="">
                  {text}
                </span>
              </TooltipTrigger>
              <TooltipContent maxWidth={TOOLTIP_MAX_WIDTH}>
                {children}
              </TooltipContent>
            </Tooltip>
          ) : (
            text
          )}
        </div>
        {(action || secondaryAction) && (
          <div css={S.actions}>
            {action && (
              <ActionButton action={action} kind="main" colors={colors} />
            )}
            {secondaryAction && (
              <ActionButton
                action={secondaryAction}
                kind="secondary"
                colors={colors}
              />
            )}
          </div>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          css={S.closeButton(colors)}
          aria-label={closeLabel}
          onClick={onClose}>
          <span css={S.icon} data-banner-part="" aria-hidden="true">
            <Icon name="cross" size={S.CLOSE_ICON_SIZE} color="currentColor" />
          </span>
        </button>
      )}
    </div>
  );
});

Banner.displayName = 'Banner';
