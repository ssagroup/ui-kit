import { css, SerializedStyles } from '@emotion/react';
import Icon from '@components/Icon';
import { deprecatedIconNames, iconsList } from '@components/Icon';
import { resetDeprecationWarnings } from '@utils/deprecation';
import { MapIconsType } from './types';

const renderIcon = (
  icon: keyof MapIconsType,
  size?: number,
  css?: SerializedStyles,
) => {
  const { container } = render(
    <Icon name={icon} size={size} color="#fff" css={css} />,
  );

  const svg = container.querySelector('svg') as unknown as HTMLElement;
  const element =
    svg.querySelector('path') ||
    svg.querySelector('rect') ||
    svg.querySelector('circle');

  return [svg, element];
};

const checkFillOrStrokeAttrs = (
  el: HTMLElement | SVGPathElement | null,
  name: string,
) => {
  expect(el).toBeInTheDocument();
  try {
    expect(el).toHaveAttribute('fill');
  } catch {
    try {
      expect(el).toHaveAttribute('stroke');
    } catch {
      throw new Error(`the icon "${name}" is missing attribute fill or stroke`);
    }
  }
};

describe('Icons', () => {
  iconsList.forEach((iconName) => {
    it(`Renders "${iconName}" icon with attributes`, () => {
      const [, path] = renderIcon(iconName as keyof MapIconsType);

      checkFillOrStrokeAttrs(path, iconName);
    });

    it(`Renders "${iconName}" icon with custom styles`, () => {
      const [icon] = renderIcon(
        iconName as keyof MapIconsType,
        undefined,
        css`
          background-color: magenta;
        `,
      );

      expect(icon).toHaveStyle(`
        background-color: magenta;
      `);
    });

    it(`Renders "${iconName}" icon with the default size`, () => {
      const [icon] = renderIcon(iconName as keyof MapIconsType);

      expect(icon).toBeInTheDocument();
      const width = (icon as unknown as SVGElement).getAttribute('width');
      const height = (icon as unknown as SVGElement).getAttribute('height');

      const sizeRegEx = /^\d+px$/;
      expect(width).toMatch(sizeRegEx);
      expect(height).toMatch(sizeRegEx);
    });

    it(`Renders "${iconName}" icon with a custom size`, () => {
      const [icon] = renderIcon(iconName as keyof MapIconsType, 12);

      expect(icon).toBeInTheDocument();

      expect(icon).toHaveAttribute('width', '12px');
      expect(icon).toHaveAttribute('height', '12px');
    });
  });

  it('does not render a tooltip by default', () => {
    const { container } = render(<Icon name="arrow-up" color="#fff" />);

    expect(container.querySelector('svg title')).not.toBeInTheDocument();
  });

  it('renders a custom tooltip trigger when tooltip is provided', () => {
    const { container } = render(
      <Icon name="arrow-up" color="#fff" tooltip="Arrow Up" />,
    );

    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('svg title')).not.toBeInTheDocument();
  });

  describe('deprecated names', () => {
    const entries = Object.entries(deprecatedIconNames) as Array<
      [keyof MapIconsType, keyof MapIconsType]
    >;
    let warnSpy: jest.SpyInstance;

    beforeEach(() => {
      resetDeprecationWarnings();
      warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
      warnSpy.mockRestore();
    });

    it('maps every old name to an existing icon, and no old name is still current', () => {
      entries.forEach(([oldName, newName]) => {
        expect(iconsList).toContain(newName);
        expect(iconsList).not.toContain(oldName);
      });
    });

    it.each(entries)('renders "%s" as "%s"', (oldName, newName) => {
      const { container: oldContainer } = render(<Icon name={oldName} />);
      const { container: newContainer } = render(<Icon name={newName} />);

      expect(oldContainer.innerHTML).not.toBe('');
      expect(oldContainer.innerHTML).toBe(newContainer.innerHTML);
    });

    it('warns once per old name, naming the replacement', () => {
      render(<Icon name="busket" />);
      render(<Icon name="busket" />);

      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('"busket" is deprecated. Use "basket"'),
      );
    });

    it('does not warn for current names', () => {
      render(<Icon name="basket" />);

      expect(warnSpy).not.toHaveBeenCalled();
    });
  });
});
