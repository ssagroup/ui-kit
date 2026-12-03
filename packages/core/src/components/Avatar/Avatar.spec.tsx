import { act } from '@testing-library/react';
import { screen } from '../../../customTest';
import theme from '@themes/main';
import Avatar from './Avatar';
import { AvatarSizes } from './types';

describe('Avatar', () => {
  describe('Custom image', () => {
    it('renders a circular container with the image as background', () => {
      const url = 'https://example.com/photo.jpg';
      const { container } = render(<Avatar image={url} />);
      const el = container.firstChild as HTMLElement;

      expect(el).toBeInTheDocument();
      expect(el).toHaveStyleRule(
        'background',
        `url(${url}) center/cover no-repeat`,
      );
    });

    it('does not render text when image is supplied', () => {
      render(<Avatar image="https://example.com/photo.jpg" text="J" />);
      expect(screen.queryByText('J')).not.toBeInTheDocument();
    });
  });

  describe('Colored placeholder', () => {
    it('renders with a custom CSS color', () => {
      render(<Avatar color="#F7931A" />);
      const el = screen.getByTestId('avatar');

      expect(el).toHaveStyleRule('background', '#F7931A');
    });

    it('renders with a custom rgb color', () => {
      render(<Avatar color="rgb(65, 120, 225)" />);
      const el = screen.getByTestId('avatar');

      expect(el).toHaveStyleRule('background', 'rgb(65, 120, 225)');
    });

    it('renders the provided text inside the avatar', () => {
      render(<Avatar color="green" text="JL" />);
      expect(screen.getByText('JL')).toBeInTheDocument();
    });

    it('truncates text to at most two characters', () => {
      render(<Avatar color="blue" text="ABC" />);
      expect(screen.getByText('AB')).toBeInTheDocument();
    });

    it('renders colored placeholder without text when only color is given', () => {
      const { container } = render(<Avatar color="pink" />);
      const textEl = container.querySelector('span');
      expect(textEl).not.toBeInTheDocument();
    });
  });

  describe('Default placeholder', () => {
    it('renders when no props are supplied', () => {
      render(<Avatar />);
      const el = screen.getByTestId('avatar');
      expect(el).toBeInTheDocument();
    });

    it('uses the grey focused background for the default placeholder', () => {
      render(<Avatar />);
      const el = screen.getByTestId('avatar');
      expect(el).toHaveStyleRule('background', theme.colors.greyFocused);
    });

    it('renders the user icon inside the default placeholder', () => {
      const { container } = render(<Avatar />);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });
  });

  describe('Size prop', () => {
    it('defaults to medium (32px)', () => {
      const { container } = render(<Avatar />);
      const el = container.firstChild as HTMLElement;
      expect(el).toHaveStyle('width: 32px');
      expect(el).toHaveStyle('height: 32px');
    });

    it('applies large size', () => {
      const { container } = render(<Avatar size={AvatarSizes.large} />);
      const el = container.firstChild as HTMLElement;
      expect(el).toHaveStyle('width: 46px');
      expect(el).toHaveStyle('height: 46px');
    });

    it('applies small size', () => {
      const { container } = render(<Avatar size={AvatarSizes.small} />);
      const el = container.firstChild as HTMLElement;
      expect(el).toHaveStyle('width: 24px');
      expect(el).toHaveStyle('height: 24px');
    });
  });

  describe('data-testid', () => {
    it('has data-testid="avatar" on the root element', () => {
      render(<Avatar />);
      expect(screen.getByTestId('avatar')).toBeInTheDocument();
    });
  });

  describe('Priority', () => {
    it('image takes priority over color and text', () => {
      const url = 'https://example.com/photo.jpg';
      render(<Avatar image={url} color="purple" text="J" />);
      // text should not appear
      expect(screen.queryByText('J')).not.toBeInTheDocument();
      // background should use the image
      const el = screen.getByTestId('avatar');
      expect(el).toHaveStyleRule(
        'background',
        `url(${url}) center/cover no-repeat`,
      );
    });
  });

  describe('Border', () => {
    it('shows border by default for image avatars', () => {
      render(<Avatar image="https://example.com/photo.jpg" />);
      const el = screen.getByTestId('avatar');
      expect(el).toHaveStyleRule('border', `1px solid ${theme.colors.blue}`);
    });

    it('hides border by default for placeholder avatars', () => {
      render(<Avatar color="purple" text="A" />);
      const el = screen.getByTestId('avatar');
      expect(getComputedStyle(el).borderTopStyle).not.toBe('solid');
    });

    it('allows enabling border for non-image avatars', () => {
      render(<Avatar color="purple" border />);
      const el = screen.getByTestId('avatar');
      expect(el).toHaveStyleRule('border', `1px solid ${theme.colors.blue}`);
    });

    it('allows disabling border for image avatars', () => {
      render(<Avatar image="https://example.com/photo.jpg" border={false} />);
      const el = screen.getByTestId('avatar');
      expect(getComputedStyle(el).borderTopStyle).not.toBe('solid');
    });

    it('supports custom border color', () => {
      render(
        <Avatar image="https://example.com/photo.jpg" borderColor="#000" />,
      );
      const el = screen.getByTestId('avatar');
      expect(el).toHaveStyleRule('border', '1px solid #000');
    });
  });

  describe('Broken image', () => {
    /** Image objects created by the avatar, to fail their load by hand. */
    let probes: HTMLImageElement[];
    const OriginalImage = window.Image;

    beforeEach(() => {
      probes = [];
      window.Image = class extends OriginalImage {
        constructor() {
          super();
          probes.push(this);
        }
      } as typeof Image;
    });

    afterEach(() => {
      window.Image = OriginalImage;
    });

    const failLoad = (src: string) =>
      act(() => {
        probes
          .filter((probe) => probe.src.endsWith(src))
          .forEach((probe) => probe.onerror?.(new Event('error')));
      });

    it('keeps the photo while it loads', () => {
      render(<Avatar image="/missing.jpg" />);
      expect(screen.getByTestId('avatar')).toHaveStyleRule(
        'background',
        'url(/missing.jpg) center/cover no-repeat',
      );
      expect(screen.getByTestId('avatar').querySelector('svg')).toBeNull();
    });

    it('falls back to the user icon when the image fails', () => {
      render(<Avatar image="/missing.jpg" />);
      failLoad('/missing.jpg');

      const el = screen.getByTestId('avatar');
      expect(el.querySelector('svg')).toBeInTheDocument();
      expect(el).toHaveStyle({ background: theme.colors.greyFocused });
    });

    it('falls back to initials when text is set', () => {
      render(<Avatar image="/missing.jpg" text="JD" color="purple" />);
      failLoad('/missing.jpg');
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('drops the photo border on fallback unless border is set', () => {
      const { rerender } = render(<Avatar image="/missing.jpg" />);
      failLoad('/missing.jpg');
      expect(screen.getByTestId('avatar')).not.toHaveStyleRule(
        'border',
        expect.anything(),
      );

      rerender(<Avatar image="/missing.jpg" border />);
      expect(screen.getByTestId('avatar')).toHaveStyleRule(
        'border',
        expect.stringContaining('1px solid'),
      );
    });

    it('tries again when the image URL changes', () => {
      const { rerender } = render(<Avatar image="/missing.jpg" />);
      failLoad('/missing.jpg');
      rerender(<Avatar image="/photo.jpg" />);

      expect(screen.getByTestId('avatar')).toHaveStyleRule(
        'background',
        'url(/photo.jpg) center/cover no-repeat',
      );
    });
  });
});
