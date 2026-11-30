import styled from '@emotion/styled';

/** `$zIndex` is resolved by the owner from `zIndexScaleV2`; 9999 when unset. */
const NavBarBase = styled.nav<{ $zIndex?: number }>`
  align-items: center;
  justify-content: center;

  z-index: ${({ $zIndex }) => $zIndex ?? 9999};

  color: ${({ theme }) => theme.colors.greyLighter};

  input[type='checkbox'] {
    display: none;

    &:checked {
      & ~ div:first-of-type {
        background-color: #dee1ec;
      }

      & ~ div:nth-of-type(2) {
        transform: translateY(0);
        border-radius: 12px 12px 0 0;
        height: calc(100vh - 60px);

        ${({ theme }) => theme.mediaQueries.lg} {
          border-radius: 0;
          height: 100vh;
        }
      }
    }
  }

  ${({ theme }) => theme.mediaQueries.lg} {
    display: flex;

    top: 0;

    border-radius: 0;

    button {
      display: none;
    }
  }
`;

export default NavBarBase;
