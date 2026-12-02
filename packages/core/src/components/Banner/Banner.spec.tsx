import { createRef } from 'react';
import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Banner } from './Banner';

describe('Banner', () => {
  it('renders the message with the default icon, full width', () => {
    const { container } = render(<Banner>Trial ends soon</Banner>);
    const root = container.firstElementChild as HTMLElement;

    expect(screen.getByText('Trial ends soon')).toBeInTheDocument();
    expect(root.querySelector('svg')).toBeInTheDocument();
    expect(root).toHaveStyle({ width: '100%', minHeight: '48px' });
    expect(root).not.toHaveAttribute('role');
  });

  it('hides the icon with icon={null}', () => {
    const { container } = render(<Banner icon={null}>Message</Banner>);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('renders a node icon as is', () => {
    render(<Banner icon={<span data-testid="custom-icon" />}>Message</Banner>);
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
  });

  it('paints presets with the design tokens', () => {
    const { container, rerender } = render(<Banner>Message</Banner>);
    const root = () => container.firstElementChild as HTMLElement;
    expect(root()).toHaveStyle({
      background: 'rgb(65, 120, 225)',
      color: 'rgba(255, 255, 255, 1)',
    });

    rerender(<Banner color="secondary">Message</Banner>);
    expect(root()).toHaveStyle({
      background: 'rgb(222, 225, 236)',
      color: 'rgba(43, 45, 49, 1)',
    });
  });

  it('picks a contrasting text colour for custom colours', () => {
    const { container, rerender } = render(
      <Banner color="#1f2937">Message</Banner>,
    );
    const root = () => container.firstElementChild as HTMLElement;
    expect(root()).toHaveStyle({ color: 'rgba(255, 255, 255, 1)' });

    rerender(<Banner color="#fde47d">Message</Banner>);
    expect(root()).toHaveStyle({ color: 'rgba(43, 45, 49, 1)' });
  });

  it('resolves theme colour keys', () => {
    const { container } = render(<Banner color="green">Message</Banner>);
    expect(container.firstElementChild).toHaveStyle({
      background: 'rgba(82, 197, 135, 1)',
    });
  });

  it('accepts a numeric or string width', () => {
    const { container, rerender } = render(
      <Banner width={600}>Message</Banner>,
    );
    expect(container.firstElementChild).toHaveStyle({ width: '600px' });

    rerender(<Banner width="50%">Message</Banner>);
    expect(container.firstElementChild).toHaveStyle({ width: '50%' });
  });

  it('renders button actions and calls their handlers', async () => {
    const onMain = jest.fn();
    const onSecondary = jest.fn();
    render(
      <Banner
        action={{ label: 'Upgrade', onClick: onMain }}
        secondaryAction={{ label: 'Later', onClick: onSecondary }}>
        Message
      </Banner>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Upgrade' }));
    await userEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(onMain).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });

  it('renders link actions, with a safe rel for _blank', () => {
    render(
      <Banner
        action={{
          label: 'Docs',
          href: 'https://example.com',
          target: '_blank',
        }}
        secondaryAction={{ label: 'Billing', href: '/billing' }}>
        Message
      </Banner>,
    );

    const docs = screen.getByRole('link', { name: 'Docs' });
    expect(docs).toHaveAttribute('href', 'https://example.com');
    expect(docs).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('link', { name: 'Billing' })).not.toHaveAttribute(
      'rel',
    );
  });

  it('shows a close button only with onClose', async () => {
    const onClose = jest.fn();
    const { rerender } = render(<Banner>Message</Banner>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(
      <Banner onClose={onClose} closeLabel="Close trial banner">
        Message
      </Banner>,
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Close trial banner' }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('forwards the ref and HTML attributes to the root', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Banner ref={ref} role="region" aria-label="Trial" data-testid="b">
        Message
      </Banner>,
    );

    expect(ref.current).toBe(screen.getByTestId('b'));
    expect(screen.getByRole('region', { name: 'Trial' })).toBeInTheDocument();
  });

  describe('truncate', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    const hoverText = (cut: boolean) => {
      render(<Banner truncate>A long message</Banner>);
      const text = screen.getByText('A long message');
      Object.defineProperty(text, 'scrollWidth', { value: cut ? 400 : 100 });
      Object.defineProperty(text, 'clientWidth', { value: 100 });

      fireEvent.mouseEnter(text.parentElement!);
      act(() => {
        jest.advanceTimersByTime(1100);
      });
    };

    it('shows the full message in a tooltip when it is cut', () => {
      hoverText(true);
      expect(screen.getAllByText('A long message')).toHaveLength(2);
    });

    it('shows no tooltip when the message fits', () => {
      hoverText(false);
      expect(screen.getAllByText('A long message')).toHaveLength(1);
    });

    it('keeps the message on one line', () => {
      render(<Banner truncate>Message</Banner>);
      expect(screen.getByText('Message')).toHaveStyle({
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
      });
    });
  });
});
