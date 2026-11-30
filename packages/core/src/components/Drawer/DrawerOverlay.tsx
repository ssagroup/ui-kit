import {
  FloatingOverlay,
  FloatingOverlayProps,
  useTransitionStatus,
} from '@floating-ui/react';
import styled from '@emotion/styled';

import { useDrawerContext } from './DrawerProvider';
import { useZIndex } from '@styles/useZIndex';

const StyledFloatingOverlay = styled(FloatingOverlay, {
  shouldForwardProp: (propName) => !propName.startsWith('$'),
})<{
  $inPortal: boolean;
  $duration: number;
  $dismissable: boolean;
  $transitionStatus: ReturnType<typeof useTransitionStatus>['status'];
  $zIndex: number | undefined;
}>`
  transition-property: opacity;
  transition-duration: ${({ $duration }) => $duration}ms;
  transition-timing-function: ease;
  opacity: ${({ $transitionStatus }) =>
    $transitionStatus === 'close' ? 0 : 1};

  /* Portalled to <body>, so it competes with the page: the drawer tier
     (zIndexScaleV2 only; none without the flag). */
  ${({ $inPortal, $zIndex }) =>
    $inPortal && $zIndex !== undefined && `z-index: ${$zIndex};`}

  ${({ $inPortal }) =>
    !$inPortal &&
    `
    overflow: hidden !important;
    position: absolute !important;
  `}

  pointer-events: ${({ $dismissable }) => ($dismissable ? 'auto' : 'none')};
`;

export const DrawerOverlay = ({
  children,
  ...props
}: { children?: React.ReactNode } & FloatingOverlayProps) => {
  const ctx = useDrawerContext();
  const { duration, dismissable, transition, portalNode } = ctx.store;

  const inPortal = portalNode !== null;
  const zIndex = useZIndex('drawer', undefined);

  return (
    <StyledFloatingOverlay
      $inPortal={inPortal}
      $duration={duration}
      $dismissable={dismissable}
      $transitionStatus={transition.status}
      $zIndex={zIndex}
      {...props}>
      {children}
    </StyledFloatingOverlay>
  );
};
