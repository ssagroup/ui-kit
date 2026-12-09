import { isNill, path } from '@ssa-ui-kit/utils';
import { IconName, IconProps, SVGProps } from '../types';
import * as Icons from './all';
import { iconsList } from './iconsList';
import { resolveIconName } from './deprecatedIconNames';

type IconResultType = ({
  fill,
  size,
  ...props
}: SVGProps) => React.ReactElement;

const componentsList = (Object.keys(Icons) as Array<keyof typeof Icons>).map(
  (keyName) => path<typeof Icons, IconResultType>([keyName, keyName])(Icons),
);

const iconsMap = iconsList.reduce(
  (res, name, index) => {
    res[name] = componentsList[index];
    return res;
  },
  {} as Record<IconName, IconResultType>,
);

const IconMapComponent = ({ name, color, ...props }: IconProps) => {
  const Component = iconsMap[resolveIconName(name)];

  if (isNill(Component)) {
    return null;
  }

  return <Component fill={color} {...props} />;
};
export default IconMapComponent;
