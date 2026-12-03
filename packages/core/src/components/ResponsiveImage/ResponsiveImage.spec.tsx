import { fireEvent, screen } from '@testing-library/react';

import ResponsiveImage from './index';

describe('ResponsiveImage', () => {
  it('Renders with the required props', () => {
    render(
      <ResponsiveImage
        srcSet="/img/steps/steps_64.png 64w, /img/steps/steps_48.png 48w"
        sizes="(min-width: 1440px) 64px, 48px"
        src="/img/steps/steps_48.png"
        alt="Steps"
      />,
    );

    const imageEl = document.getElementsByTagName('img')[0];
    expect(imageEl).toBeInTheDocument();

    expect(imageEl).toHaveAttribute(
      'srcSet',
      '/img/steps/steps_64.png 64w, /img/steps/steps_48.png 48w',
    );
    expect(imageEl).toHaveAttribute('sizes', '(min-width: 1440px) 64px, 48px');
    expect(imageEl).toHaveAttribute('src', '/img/steps/steps_48.png');
    expect(imageEl).toHaveAttribute('alt', 'Steps');
  });

  it('Renders with custom styles ', () => {
    render(
      <ResponsiveImage
        srcSet="/img/steps/steps_64.png 64w, /img/steps/steps_48.png 48w"
        sizes="(min-width: 1440px) 64px, 48px"
        src="/img/steps/steps_48.png"
        alt="Steps"
        css={{
          marginLeft: '10px',
        }}
      />,
    );

    const imageEl = document.getElementsByTagName('img')[0];
    expect(imageEl).toBeInTheDocument();
    expect(imageEl).toHaveStyle(`margin-left: 10px`);
  });

  it('shows the picture placeholder, named by alt, when the image fails', () => {
    const { rerender } = render(
      <ResponsiveImage
        srcSet="/missing_64.png 64w"
        sizes="64px"
        src="/missing.png"
        alt="Steps"
        className="logo"
      />,
    );
    fireEvent.error(document.getElementsByTagName('img')[0]);

    const placeholder = screen.getByTestId('responsive-image-placeholder');
    expect(document.querySelector('img')).toBeNull();
    expect(placeholder).toHaveClass('logo');
    expect(screen.getByRole('img', { name: 'Steps' })).toBe(placeholder);

    rerender(
      <ResponsiveImage
        srcSet="/steps_64.png 64w"
        sizes="64px"
        src="/steps.png"
        alt="Steps"
      />,
    );
    expect(document.querySelector('img')).toHaveAttribute('src', '/steps.png');
  });

  it('keeps an image with empty alt decorative when it fails', () => {
    render(
      <ResponsiveImage srcSet="/a.png 1w" sizes="1px" src="/a.png" alt="" />,
    );
    fireEvent.error(document.getElementsByTagName('img')[0]);
    expect(screen.getByTestId('responsive-image-placeholder')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});
