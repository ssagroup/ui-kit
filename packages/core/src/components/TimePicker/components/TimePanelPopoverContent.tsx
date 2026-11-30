import type { ReactNode } from 'react';
import { useTheme } from '@emotion/react';
import { PopoverContent } from '@components/Popover';
import { useZIndex } from '@styles/useZIndex';

/**
 * The dropdown surface round a `TimePanel`. Focus stays in the input so
 * typing keeps working; ArrowDown moves it into the columns. The
 * `data-time-panel` wrapper is what `useTimePanelDropdown` looks for when
 * Tab leaves the last column.
 *
 * @internal
 */
export const TimePanelPopoverContent = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => {
  const theme = useTheme();
  const zIndex = useZIndex('popover', 100);
  return (
    <PopoverContent
      isFocusManagerDisabled
      className={className}
      css={{
        background: theme.colors.white,
        boxShadow: `-4px 4px 14px 0px ${theme.colors.greyDarker14}`,
        borderRadius: 16,
        zIndex,
      }}>
      <div data-time-panel="">{children}</div>
    </PopoverContent>
  );
};
