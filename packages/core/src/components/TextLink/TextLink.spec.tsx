import { createRef } from 'react';
import { css } from '@emotion/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';

import { TextLink } from './TextLink';

const inRouter = (ui: React.ReactElement) =>
  render(<MemoryRouter>{ui}</MemoryRouter>);

describe('TextLink', () => {
  it('renders a router link for `to`', () => {
    const { getByRole } = inRouter(
      <TextLink to="/settings">Settings</TextLink>,
    );

    expect(getByRole('link', { name: 'Settings' })).toHaveAttribute(
      'href',
      '/settings',
    );
  });

  it('navigates through the router without a page load', async () => {
    const onNavigate = jest.fn();
    const { getByRole } = inRouter(
      <TextLink to="/next" onClick={onNavigate}>
        Next
      </TextLink>,
    );

    await userEvent.click(getByRole('link'));
    expect(onNavigate).toHaveBeenCalled();
    // react-router prevents the native navigation for in-app links.
    expect(onNavigate.mock.calls[0][0].defaultPrevented).toBe(true);
  });

  it('renders a plain anchor for `href`', () => {
    const { getByRole } = render(
      <TextLink href="https://example.com">Docs</TextLink>,
    );

    const link = getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).not.toHaveAttribute('rel');
  });

  it('defaults rel for target="_blank" and keeps an explicit one', () => {
    const { getAllByRole } = render(
      <>
        <TextLink href="https://a.com" target="_blank">
          A
        </TextLink>
        <TextLink href="https://b.com" target="_blank" rel="nofollow">
          B
        </TextLink>
      </>,
    );

    const [a, b] = getAllByRole('link');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    expect(b).toHaveAttribute('rel', 'nofollow');
  });

  it('renders named icons hidden from assistive tech, nodes as they are', () => {
    const { getByRole, container } = render(
      <TextLink
        href="#"
        startIcon="carrot-left"
        endIcon={<span data-testid="custom">!</span>}>
        Back
      </TextLink>,
    );

    expect(getByRole('link', { name: /Back/ })).toBeInTheDocument();
    const hidden = container.querySelectorAll('[aria-hidden="true"]');
    expect(hidden).toHaveLength(1);
    expect(hidden[0].querySelector('svg')).not.toBeNull();
    expect(container.querySelector('[data-testid="custom"]')).not.toBeNull();
  });

  it('draws the underline by default and drops it with underline={false}', () => {
    const { getAllByText } = render(
      <>
        <TextLink href="#">On</TextLink>
        <TextLink href="#" underline={false}>
          Off
        </TextLink>
      </>,
    );

    const [on, off] = getAllByText(/On|Off/);
    expect(on).toHaveStyleRule('content', "''", { target: '::after' });
    expect(off).not.toHaveStyleRule('content', "''", { target: '::after' });
  });

  it('paints the underline in the text colour, softened until hover', () => {
    const { getByRole, getByText } = render(
      <TextLink href="#" color="#ff0000">
        Red
      </TextLink>,
    );

    const text = getByText('Red');
    expect(text).toHaveStyleRule('background', 'currentColor', {
      target: '::after',
    });
    expect(text).toHaveStyleRule('opacity', '0.4', { target: '::after' });
    expect(getByRole('link')).toHaveStyleRule('opacity', '1', {
      target: ':hover [data-text-link-text]::after',
    });
  });

  it('applies preset and custom colours', () => {
    const { getAllByRole } = render(
      <>
        <TextLink href="#">Primary</TextLink>
        <TextLink href="#" color="neutral">
          Neutral
        </TextLink>
        <TextLink href="#" color="#ff0000">
          Hex
        </TextLink>
      </>,
    );

    const [primary, neutral, hex] = getAllByRole('link');
    expect(primary).toHaveStyleRule('color', 'rgb(65, 120, 225)');
    expect(primary).toHaveStyleRule('color', 'rgb(14, 75, 193)', {
      target: ':hover',
    });
    expect(neutral).toHaveStyleRule('color', 'rgba(43, 45, 49, 0.8)');
    expect(hex).toHaveStyleRule('color', '#ff0000');
  });

  it('disables the link: no destination, no click, announced as disabled', async () => {
    const onClick = jest.fn();
    const { getByRole } = inRouter(
      <TextLink to="/x" disabled onClick={onClick} state={{ a: 1 }}>
        Off
      </TextLink>,
    );

    const link = getByRole('link', { name: 'Off' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).not.toHaveAttribute('state');
    await userEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('forwards ref, className, css and other attributes', () => {
    const ref = createRef<HTMLAnchorElement>();
    const { getByRole } = render(
      <TextLink
        ref={ref}
        href="/file.pdf"
        download
        className="custom"
        css={css({ marginLeft: 8 })}>
        Download
      </TextLink>,
    );

    const link = getByRole('link');
    expect(ref.current).toBe(link);
    expect(link).toHaveClass('custom');
    expect(link).toHaveAttribute('download');
    expect(link).toHaveStyleRule('margin-left', '8px');
  });
});
