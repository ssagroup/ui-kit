import styled from '@emotion/styled';
import { Theme } from '@emotion/react';
import { FIELD_CONTROL_RADIUS } from '@styles/fieldControl';

type Status = 'basic' | 'error' | 'success';

const borderColors = (theme: Theme, status: Status) => {
  switch (status) {
    case 'error':
      return {
        rest: theme.palette.error.light,
        hover: theme.palette.error.main,
        focus: theme.palette.error.dark,
      };
    case 'success':
      return {
        rest: theme.palette.success.light,
        hover: theme.palette.success.main,
        focus: theme.palette.success.dark,
      };
    default:
      return {
        rest: theme.colors.grey,
        hover: theme.colors.greyDarker80,
        focus: theme.palette.primary.light,
      };
  }
};

/**
 * The bordered field round both inputs. Border colours follow Input's
 * (rest / hover / focus per status), with focus taken from `:focus-within`
 * since the focus sits on one of the two inner inputs.
 */
export const Control = styled.div<{
  status: Status;
  disabled: boolean;
  height: number;
}>`
  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  height: ${({ height }) => height}px;
  padding: 0 14px;
  border: 1px solid ${({ theme, status }) => borderColors(theme, status).rest};
  border-radius: ${FIELD_CONTROL_RADIUS}px;
  background: ${({ theme, disabled }) =>
    disabled ? theme.palette.secondary.light : theme.colors.white};
  cursor: ${({ disabled }) => (disabled ? 'default' : 'text')};

  ${({ disabled, theme, status }) =>
    disabled
      ? `border-color: ${theme.colors.grey};`
      : `
    &:hover {
      border-color: ${borderColors(theme, status).hover};
    }
    &:focus-within {
      border-color: ${borderColors(theme, status).focus};
    }
  `}
`;

/** Each side is a bare `<input>`; the border belongs to `Control`. */
export const SideInput = styled.input`
  flex: 1 1 0;
  /* A percentage width lets the input shrink below its size-attribute width. */
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.greyDarker};
  font-family: inherit;
  font-weight: 500;
  font-size: 0.875rem;
  line-height: 18px;

  &::placeholder {
    color: ${({ theme }) => theme.colors.greyDarker80};
  }

  &:disabled {
    color: ${({ theme }) => theme.colors.grey};
    cursor: default;
    &::placeholder {
      color: ${({ theme }) => theme.colors.grey};
    }
  }
`;

export const Separator = styled.span`
  display: flex;
  flex-shrink: 0;
  margin: 0 8px;
`;
