import { createRef } from 'react';
import { screen } from '@testing-library/react';

import { tintColor } from '@utils/colorUtils';

import { EmptyState } from './EmptyState';

const circleOf = (container: HTMLElement) =>
  container.querySelector('[aria-hidden="true"]') as HTMLElement;

describe('EmptyState', () => {
  it('renders the default icon in a large circle, with no role', () => {
    const { container } = render(<EmptyState />);
    const root = container.firstElementChild as HTMLElement;
    const circle = circleOf(container);

    expect(root).not.toHaveAttribute('role');
    expect(circle.querySelector('svg')).toBeInTheDocument();
    expect(circle).toHaveStyle({ width: '120px', height: '120px' });
    expect(root.textContent).toBe('');
  });

  it('renders title, description and action', () => {
    render(
      <EmptyState
        title="No results"
        description="Try a different search term."
        action={<button type="button">Clear</button>}
      />,
    );

    expect(screen.getByText('No results')).toBeInTheDocument();
    expect(
      screen.getByText('Try a different search term.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('scales the circle with size', () => {
    const { container, rerender } = render(<EmptyState size="small" />);
    expect(circleOf(container)).toHaveStyle({ width: '64px' });

    rerender(<EmptyState size="medium" />);
    expect(circleOf(container)).toHaveStyle({ width: '88px' });
  });

  it('hides the circle with icon={null}', () => {
    const { container } = render(<EmptyState icon={null} title="Empty" />);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
    expect(circleOf(container)).toBeNull();
  });

  it('renders a node icon as is', () => {
    render(<EmptyState icon={<span data-testid="custom-icon" />} />);
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
  });

  it('uses the design colours by default', () => {
    const { container } = render(<EmptyState />);
    expect(circleOf(container)).toHaveStyle({
      background: 'rgba(238, 241, 247, 1)',
      color: tintColor('rgba(65, 120, 225, 1)', 0.45),
    });
  });

  it('paints the icon with a theme key or CSS colour and tints the circle', () => {
    const { container, rerender } = render(<EmptyState color="green" />);
    expect(circleOf(container)).toHaveStyle({
      color: 'rgba(82, 197, 135, 1)',
      background: tintColor('rgba(82, 197, 135, 1)', 0.12),
    });

    rerender(<EmptyState color="#000000" />);
    expect(circleOf(container)).toHaveStyle({
      color: '#000000',
      background: 'rgb(224, 224, 224)',
    });
  });

  it('passes HTML attributes and the ref to the root', () => {
    const ref = createRef<HTMLDivElement>();
    render(<EmptyState ref={ref} role="status" data-testid="empty" />);

    expect(ref.current).toBe(screen.getByTestId('empty'));
    expect(ref.current).toHaveAttribute('role', 'status');
  });
});

describe('tintColor', () => {
  it('mixes readable colours with white', () => {
    expect(tintColor('#ffffff', 0.5)).toBe('rgb(255, 255, 255)');
    expect(tintColor('#000000', 0.5)).toBe('rgb(128, 128, 128)');
    expect(tintColor('rgb(0, 0, 255)', 1)).toBe('rgb(0, 0, 255)');
  });

  it('leaves unreadable colours to color-mix()', () => {
    expect(tintColor('var(--brand)', 0.12)).toBe(
      'color-mix(in srgb, var(--brand) 12%, white)',
    );
  });
});
