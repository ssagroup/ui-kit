import styled from '@emotion/styled';
import { css } from '@emotion/react';
import type { TimePickerSize } from './types';

const CELL_HEIGHT = 40;

/**
 * Figma's `Time Picker` pop-up: 24px padding round a row of 56px columns,
 * 8 rows of 40px cells visible (368px tall in total).
 */
export const Panel = styled.div`
  display: flex;
  gap: 8px;
  box-sizing: border-box;
  height: 368px;
  padding: 24px;
  overflow: hidden;
`;

/**
 * Each column scrolls on its own. The trailing spacer is one cell shorter than
 * the column, so even the last option can scroll up to the top row, where the
 * selected value sits.
 */
export const Column = styled.div<{ isStatic?: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  height: 100%;
  overflow-y: auto;
  border-radius: 6px;
  outline: none;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  /* A static column (AM/PM) never scrolls, so it needs no spacer. */
  &::after {
    content: '';
    flex-shrink: 0;
    height: ${({ isStatic }) =>
      isStatic ? '0' : `calc(100% - ${CELL_HEIGHT}px)`};
  }
  &:focus-visible {
    box-shadow: 0 0 0 2px ${({ theme }) => theme.palette.primary.light};
  }
`;

export const Cell = styled.div<{
  isSelected: boolean;
  isDisabled: boolean;
  isMeridiem?: boolean;
}>`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 56px;
  height: ${CELL_HEIGHT}px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: ${({ isMeridiem }) => (isMeridiem ? 600 : 500)};
  line-height: 18px;
  cursor: pointer;
  user-select: none;
  color: ${({ theme, isSelected, isDisabled }) => {
    if (isSelected) return theme.colors.white;
    return isDisabled ? theme.colors.grey : theme.colors.greyDarker;
  }};
  background: ${({ theme, isSelected }) =>
    isSelected ? theme.palette.primary.main : 'none'};
  ${({ isDisabled }) =>
    isDisabled &&
    css`
      cursor: default;
      pointer-events: none;
    `}
  &:hover {
    background: ${({ theme, isSelected }) =>
      isSelected ? theme.palette.primary.main : theme.palette.secondary.light};
  }
`;

/** Outer field height per size (border included under fieldGeometryV2). */
export const FIELD_HEIGHTS: Record<TimePickerSize, number> = {
  large: 44,
  medium: 40,
  small: 36,
};
