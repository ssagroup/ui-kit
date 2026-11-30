import { createPortal } from 'react-dom';
import {
  useFullscreenMode,
  WithFullscreenMode,
} from '@components/FullscreenModeContext';
import { PieChartProps } from './types';
import { PieChartInternal } from './PieChartInternal';
import { FullscreenChartLayer } from '../common/FullscreenChartLayer';

export const PieChartComponent = (props: PieChartProps) => {
  const fullscreenModeProps = useFullscreenMode();

  if (fullscreenModeProps.isFullscreenMode) {
    return createPortal(
      <FullscreenChartLayer>
        <PieChartInternal {...props} {...fullscreenModeProps} />
      </FullscreenChartLayer>,
      props.container || document.body,
    );
  }

  return <PieChartInternal {...props} {...fullscreenModeProps} />;
};

export const PieChart = WithFullscreenMode(
  PieChartComponent,
) as typeof PieChartComponent;
