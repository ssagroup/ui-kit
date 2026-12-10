import userEvent from '@testing-library/user-event';
import React from 'react';

import { Chip } from './index';
import theme from '@themes/main';
import { screen } from '../../../customTest';

describe('Chip', () => {
  describe('Rendering', () => {
    it('Renders with label', () => {
      render(<Chip label="Test Chip" />);

      const chip = screen.getByText('Test Chip');
      expect(chip).toBeInTheDocument();
    });

    it('Renders with ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Chip label="Test Chip" ref={ref} icon={undefined} />);

      expect(ref.current?.textContent).toContain('Test Chip');
    });

    it('Renders with title', () => {
      render(<Chip title="Title" label="Label" />);

      const title = screen.getByText('Title');
      expect(title).toBeInTheDocument();
    });
  });

  describe('Sizes', () => {
    it('Renders small size', () => {
      render(<Chip label="Small" size="small" />);

      const chip = screen.getByText('Small').closest('div');
      expect(chip).toHaveStyle('height: 24px');
      expect(chip).toHaveStyle('font-size: 12px');
    });

    it('Renders large size', () => {
      render(<Chip label="Large" size="large" />);

      const chip = screen.getByText('Large').closest('div');
      expect(chip).toHaveStyle('height: 40px');
      expect(chip).toHaveStyle('font-size: 16px');
    });
  });

  describe('Variants', () => {
    it('Renders filled variant', () => {
      render(<Chip label="Filled" />);

      const chip = screen.getByText('Filled').closest('div');
      expect(chip).toHaveStyleRule(
        'background-color',
        theme.colors.greyLighter,
      );
      expect(chip).toHaveStyleRule('border', 'none');
    });

    it('Renders outlined variant', () => {
      render(<Chip label="Outlined" variant="outlined" />);

      const chip = screen.getByText('Outlined').closest('div');
      // Default outlined uses grey at 8% opacity (color-mix)
      expect(chip).toHaveStyleRule(
        'background-color',
        expect.stringContaining('color-mix'),
      );
      expect(chip).toHaveStyleRule('border', `1px solid ${theme.colors.grey}`);
    });
  });

  describe('Colors', () => {
    it('Renders with default color', () => {
      render(<Chip label="Default" />);

      const chip = screen.getByText('Default').closest('div');
      expect(chip).toHaveStyleRule('color', theme.colors.greyDarker);
    });

    it('Renders with primary color (filled)', () => {
      render(<Chip label="Primary" color="primary" />);

      const chip = screen.getByText('Primary').closest('div');
      expect(chip).toHaveStyleRule(
        'background-color',
        theme.palette.primary.main,
      );
      expect(chip).toHaveStyleRule(
        'border',
        `1px solid ${theme.palette.primary.main}`,
      );
      expect(chip).toHaveStyleRule('color', theme.colors.white);
    });

    it('Renders with primary color (outlined)', () => {
      render(<Chip label="Primary" color="primary" variant="outlined" />);

      const chip = screen.getByText('Primary').closest('div');
      // Outlined uses light color at 8% opacity (color-mix)
      expect(chip).toHaveStyleRule(
        'background-color',
        expect.stringContaining('color-mix'),
      );
      expect(chip).toHaveStyleRule(
        'border',
        `1px solid ${theme.palette.primary.main}`,
      );
      expect(chip).toHaveStyleRule('color', theme.palette.primary.dark);
    });

    it('Renders title with primary color', () => {
      render(<Chip title="Title" label="Label" color="primary" />);

      const title = screen.getByText('Title');
      const label = screen.getByText('Label');
      expect(title).toBeInTheDocument();
      expect(label).toBeInTheDocument();
    });

    it('Renders title with outlined variant and color', () => {
      render(
        <Chip title="Title" label="Label" color="success" variant="outlined" />,
      );

      const title = screen.getByText('Title');
      const label = screen.getByText('Label');
      expect(title).toBeInTheDocument();
      expect(label).toBeInTheDocument();
    });

    it('Renders with warning color', () => {
      render(<Chip label="Warning" color="warning" />);

      const chip = screen.getByText('Warning').closest('div');
      expect(chip).toHaveStyleRule(
        'background-color',
        theme.palette.warning.main,
      );
      expect(chip).toHaveStyleRule(
        'border',
        `1px solid ${theme.palette.warning.main}`,
      );
      expect(chip).toHaveStyleRule('color', theme.colors.white);
    });
  });

  describe('Disabled State', () => {
    it('Renders disabled chip', () => {
      render(<Chip label="Disabled" disabled />);

      const chip = screen.getByText('Disabled').closest('[aria-disabled]');
      expect(chip).toHaveAttribute('aria-disabled', 'true');
      expect(chip).toHaveStyleRule('opacity', '0.6');
    });

    it('Disabled chip does not trigger onClick', async () => {
      const user = userEvent.setup();
      const mockOnClick = jest.fn();

      render(<Chip label="Disabled" disabled onClick={mockOnClick} />);

      const chip = screen.getByText('Disabled');
      await user.click(chip);

      expect(mockOnClick).not.toHaveBeenCalled();
    });

    it('Disabled chip shows delete button but keeps it disabled', () => {
      const mockOnDelete = jest.fn();

      render(<Chip label="Disabled" disabled onDelete={mockOnDelete} />);

      const deleteButton = screen.getByLabelText('Delete');
      expect(deleteButton).toBeInTheDocument();
      expect(deleteButton).toBeDisabled();
    });
  });

  describe('Icons and Avatars', () => {
    it('Renders with icon', () => {
      const { container } = render(<Chip label="With Icon" icon="calendar" />);

      const chip = screen.getByText('With Icon');
      expect(chip).toBeInTheDocument();

      expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('Renders with avatar', () => {
      render(
        <Chip label="With Avatar" avatar={<div data-testid="avatar">A</div>} />,
      );

      const chip = screen.getByText('With Avatar');
      expect(chip).toBeInTheDocument();

      const avatar = screen.getByTestId('avatar');
      expect(avatar).toBeInTheDocument();
    });

    it('Does not render icon when showIcon is false', () => {
      const { container } = render(<Chip label="No Icon" showIcon={false} />);

      expect(container.querySelector('svg')).not.toBeInTheDocument();
    });
  });

  describe('Delete Functionality', () => {
    it('Renders delete button when onDelete is provided', () => {
      const mockOnDelete = jest.fn();

      render(<Chip label="Deletable" onDelete={mockOnDelete} />);

      const deleteButton = screen.getByLabelText('Delete');
      expect(deleteButton).toBeInTheDocument();
    });

    it('Calls onDelete on Backspace key', async () => {
      const user = userEvent.setup();
      const mockOnDelete = jest.fn();

      render(<Chip label="Deletable" onDelete={mockOnDelete} />);

      const chip = screen.getByText('Deletable').closest('div');
      chip?.focus();
      await user.keyboard('{Backspace}');

      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });

    it('Does not call onDelete when disabled', async () => {
      const user = userEvent.setup();
      const mockOnDelete = jest.fn();

      render(<Chip label="Disabled" disabled onDelete={mockOnDelete} />);

      const chip = screen.getByText('Disabled').closest('div');
      chip?.focus();
      await user.keyboard('{Backspace}');

      expect(mockOnDelete).not.toHaveBeenCalled();
    });

    it('Renders custom delete icon', () => {
      const mockOnDelete = jest.fn();

      render(
        <Chip label="Custom Delete" onDelete={mockOnDelete} deleteIcon="bin" />,
      );

      const deleteButton = screen.getByLabelText('Delete');
      expect(deleteButton).toBeInTheDocument();

      const customIcon = deleteButton?.querySelector('svg');
      expect(customIcon).toBeInTheDocument();
    });
  });

  describe('Click Functionality', () => {
    it('Calls onClick when chip is clicked', async () => {
      const user = userEvent.setup();
      const mockOnClick = jest.fn();

      render(<Chip label="Clickable" onClick={mockOnClick} />);

      const chip = screen.getByText('Clickable');
      await user.click(chip);

      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });

    it('Calls onClick when clickable prop is true', async () => {
      const user = userEvent.setup();
      const mockOnClick = jest.fn();

      render(<Chip label="Clickable" clickable onClick={mockOnClick} />);

      const chip = screen.getByText('Clickable');
      await user.click(chip);

      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('Custom Styles', () => {
    it('Renders with custom CSS', () => {
      render(
        <Chip
          label="Custom"
          css={{ backgroundColor: 'red', color: 'white' }}
        />,
      );

      const chip = screen.getByText('Custom').closest('div');
      expect(chip).toHaveStyleRule('background-color', 'red');
      expect(chip).toHaveStyleRule('color', 'white');
    });

    it('Custom styles work with disabled state', () => {
      render(
        <Chip
          label="Disabled Custom"
          disabled
          css={{ backgroundColor: 'blue' }}
        />,
      );

      const chip = screen
        .getByText('Disabled Custom')
        .closest('[aria-disabled]');
      expect(chip).toHaveAttribute('aria-disabled', 'true');
      expect(chip).toHaveStyleRule('background-color', 'blue');
    });
  });

  describe('Custom colors', () => {
    it('uses a hex color for border and text in outlined', () => {
      render(<Chip label="Hex" color="#2465e3" variant="outlined" />);

      const chip = screen.getByText('Hex').closest('div');
      expect(chip).toHaveStyleRule('border', '1px solid #2465e3');
      expect(chip).toHaveStyleRule('color', '#2465e3');
    });

    it('darkens outlined text that would be unreadable on its tint', () => {
      render(<Chip label="Light" color="#ff8a00" variant="outlined" />);

      const chip = screen.getByText('Light').closest('div');
      expect(chip).toHaveStyleRule('border', '1px solid #ff8a00');
      expect(chip).not.toHaveStyleRule('color', '#ff8a00');
      expect(chip).toHaveStyleRule('color', expect.stringMatching(/^rgb\(/));
    });

    it('resolves a theme color key and picks readable filled text', () => {
      render(<Chip label="Key" color="purple" />);

      const chip = screen.getByText('Key').closest('div');
      expect(chip).toHaveStyleRule('background-color', theme.colors.purple);
      expect(chip).toHaveStyleRule('color', theme.colors.white);
    });

    it('picks dark filled text on a light custom color', () => {
      render(<Chip label="Light" color="#fff3c4" />);

      const chip = screen.getByText('Light').closest('div');
      expect(chip).toHaveStyleRule('color', theme.colors.greyDarker);
    });
  });
});
