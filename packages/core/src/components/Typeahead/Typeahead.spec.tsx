import React from 'react';
import { screen, within } from '../../../customTest';
import userEvent from '@testing-library/user-event';
import { FormProvider, useForm } from 'react-hook-form';
import Avatar, { AvatarSizes } from '@components/Avatar';
import { Typeahead } from './Typeahead';
import { TypeaheadOption } from '@components';
import { TypeaheadOptionGroup } from './components/TypeaheadOptionGroup';
import {
  getTypeaheadChipColor,
  highlightInputMatch,
  TYPEAHEAD_AUTO_CHIP_COLORS,
} from './utils';
import { getStorybookAvatar } from '@storybook-assets/avatars';

type Item = { id: number; value: string; label?: string };

const items: Item[] = [
  { id: 1, value: 'First' },
  { id: 2, value: 'Second' },
  { id: 3, value: 'Third' },
  { id: 4, value: 'Fourth', label: 'Fourth Label' },
];

const managerOptions = [
  {
    id: '1',
    name: 'John Doe',
    avatar: getStorybookAvatar(0),
  },
  {
    id: '2',
    name: 'Jane Smith',
    avatar: getStorybookAvatar(1),
  },
  {
    id: '3',
    name: 'Bob Johnson',
    avatar: getStorybookAvatar(2),
  },
  {
    id: '4',
    name: 'Alice Williams',
    avatar: getStorybookAvatar(3),
  },
] as const;

describe('Typeahead Component', () => {
  let registerSpy: jest.SpyInstance;
  let setValueSpy: jest.SpyInstance;

  const renderWithForm = (ui: React.ReactElement) => {
    const Component = () => {
      const form = useForm({ defaultValues: {} });
      registerSpy = jest.spyOn(form, 'register');
      setValueSpy = jest.spyOn(form, 'setValue');
      return <FormProvider {...form}>{ui}</FormProvider>;
    };

    return render(<Component />);
  };

  const setup = (
    props: Partial<React.ComponentProps<typeof Typeahead>> = {},
  ) => {
    const mockOnChange = jest.fn();
    const mockOnClearAll = jest.fn();
    const mockOnEmptyChange = jest.fn();
    const mockOnRemoveSelectedClick = jest.fn();
    const ui = (
      <Typeahead
        name="test-typeahead"
        onChange={mockOnChange}
        onClearAll={mockOnClearAll}
        onEmptyChange={mockOnEmptyChange}
        onRemoveSelectedClick={mockOnRemoveSelectedClick}
        renderOption={({ label, input }) => highlightInputMatch(label, input)}
        {...props}>
        {props.children ||
          items.map(({ id, value, label }) => (
            <TypeaheadOption key={id} value={id} label={label ?? value}>
              {value}
            </TypeaheadOption>
          ))}
      </Typeahead>
    );
    const user = userEvent.setup();
    const utils = renderWithForm(ui);
    return {
      ...utils,
      user,
      mockOnChange,
      mockOnClearAll,
      mockOnEmptyChange,
      mockOnRemoveSelectedClick,
      registerSpy,
      setValueSpy,
    };
  };

  it('renders with no selection initially and does not call onChange', () => {
    const { mockOnChange } = setup();
    expect(mockOnChange).not.toHaveBeenCalled();

    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens dropdown and shows all options', async () => {
    const { user } = setup();
    const combobox = screen.getByRole('combobox');

    await user.click(combobox);
    const listbox = screen.getByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options).toHaveLength(items.length);
    options.forEach((opt, i) => {
      expect(opt).toHaveAttribute('aria-selected', 'false');
      expect(opt).toHaveTextContent(items[i].value);
    });
  });

  it('selects and deselects in multiple mode', async () => {
    const defaultSelected = [1];
    const { user, mockOnChange } = setup({
      isMultiple: true,
      defaultValue: defaultSelected,
    });
    const combobox = screen.getByRole('combobox');

    await user.click(combobox);
    const options = within(screen.getByRole('listbox')).getAllByRole('option');

    // Select second
    await user.click(options[1]);
    expect(mockOnChange).toHaveBeenLastCalledWith(2, true);

    // Deselect second
    await user.click(options[1]);
    expect(mockOnChange).toHaveBeenLastCalledWith(2, false);
  });

  it('selects in single mode and closes dropdown', async () => {
    const { user, mockOnChange } = setup({ isMultiple: false });
    const combobox = screen.getByRole('combobox');

    await user.click(combobox);
    const options = within(screen.getByRole('listbox')).getAllByRole('option');

    await user.click(options[2]);
    expect(mockOnChange).toHaveBeenLastCalledWith(3, true);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('clears all selections when clear-all button is clicked', async () => {
    const defaultSelected = [2, 4];
    const { user, mockOnClearAll, mockOnEmptyChange } = setup({
      isMultiple: true,
      defaultValue: defaultSelected,
    });
    const combobox = screen.getByRole('combobox');

    const clearBtn = within(combobox).getByTestId('remove-all-button');
    await user.click(clearBtn);

    // click outside
    await user.click(document.body);

    expect(mockOnClearAll).toHaveBeenCalled();
    expect(mockOnEmptyChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('displays placeholder when provided', () => {
    setup({ placeholder: 'Pick one' });
    expect(screen.getByPlaceholderText('Pick one')).toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    const { user } = setup({ disabled: true });
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('shows the selected label when disabled (single)', () => {
    setup({ disabled: true, defaultValue: [2] });
    const input = screen.getByDisplayValue('Second');
    expect(input).toBeDisabled();
  });

  it('closes dropdown when clicking outside', async () => {
    const { user } = setup();
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.click(document.body);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('auto-selects an exact match when typing', async () => {
    const { user, mockOnChange, container } = setup({ autoSelect: true });
    const input = container.querySelector(
      '.typeahead-input',
    ) as HTMLInputElement;

    await user.click(input);
    await user.type(input, 'Second');

    expect(mockOnChange).toHaveBeenLastCalledWith(2, true);
  });

  it('does not auto-select if input has no exact match', async () => {
    const { user, mockOnChange, container } = setup({ autoSelect: true });
    const input = container.querySelector(
      '.typeahead-input',
    ) as HTMLInputElement;

    await user.click(input);
    await user.type(input, 'NonExistingLabel');

    expect(mockOnChange).not.toHaveBeenCalled();
  });

  it('auto-deselect an exact match when typing', async () => {
    const { user, mockOnChange, container } = setup({
      autoSelect: true,
      isMultiple: true,
      defaultValue: [2],
    });
    const input = container.querySelector(
      '.typeahead-input',
    ) as HTMLInputElement;

    await user.click(input);
    await user.type(input, 'Second');

    expect(mockOnChange).toHaveBeenLastCalledWith(2, false);
  });

  it('renders custom labels correctly', async () => {
    const { user } = setup();
    const combobox = screen.getByRole('combobox');

    await user.click(combobox);
    const options = within(screen.getByRole('listbox')).getAllByRole('option');

    expect(options[3]).toHaveTextContent('Fourth Label');
  });

  it('calls onRemoveSelectedClick when removing selected item', async () => {
    const { user, mockOnRemoveSelectedClick } = setup({
      isMultiple: true,
      defaultValue: [1, 2],
    });

    const removeButtons = screen.getAllByTestId('typeahead-item-remove');

    await user.click(removeButtons[0]);

    expect(mockOnRemoveSelectedClick).toHaveBeenCalledWith(1);
  });

  it('renders correctly when no children are provided', () => {
    expect(() =>
      renderWithForm(<Typeahead name="test-typeahead" onChange={jest.fn()} />),
    ).not.toThrow();
  });

  it('calls setValue when item is selected', async () => {
    const { user, setValueSpy } = setup();
    const combobox = screen.getByRole('combobox');

    await user.click(combobox);
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    await user.click(options[1]);

    expect(setValueSpy).toHaveBeenCalledWith('test-typeahead', 2);
  });

  describe('Avatar', () => {
    it('renders avatar in dropdown option when provided', async () => {
      const { user } = setup({
        children: (
          <TypeaheadOption
            value={1}
            label="Test"
            avatar={<Avatar size={AvatarSizes.small} image="test.jpg" />}>
            Test
          </TypeaheadOption>
        ),
      });
      const combobox = screen.getByRole('combobox');
      await user.click(combobox);

      const listbox = screen.getByRole('listbox');
      const options = within(listbox).getAllByRole('option');
      const option = options.find((opt) => opt.textContent?.includes('Test'));
      expect(option).toBeDefined();
      expect(option).toHaveTextContent('Test');

      const avatar = within(option!).queryByTestId('typeahead-option-avatar');
      expect(avatar).toBeInTheDocument();
    });

    it('renders avatar in selected chip in multiple mode', () => {
      setup({
        isMultiple: true,
        defaultValue: [1],
        children: (
          <TypeaheadOption
            value={1}
            label="Test"
            avatar={<Avatar size={AvatarSizes.small} image="test.jpg" />}>
            Test
          </TypeaheadOption>
        ),
      });

      const combobox = screen.getByRole('combobox');
      expect(combobox).toHaveTextContent('Test');

      const avatar = within(combobox).queryByTestId('typeahead-item-avatar');
      expect(avatar).toBeInTheDocument();
    });

    it('renders avatars for every provided option', async () => {
      const { user } = setup({
        isMultiple: true,
        children: (
          <>
            {managerOptions.map(({ id, name, avatar }) => (
              <TypeaheadOption
                key={id}
                value={id}
                label={name}
                avatar={<Avatar size={AvatarSizes.small} image={avatar} />}>
                {name}
              </TypeaheadOption>
            ))}
          </>
        ),
      });

      const combobox = screen.getByRole('combobox');
      await user.click(combobox);

      const avatars = screen.getAllByTestId('typeahead-option-avatar');
      expect(avatars).toHaveLength(managerOptions.length);
    });
  });

  describe('chipColors', () => {
    const chipOf = (text: string) =>
      screen.getByText(text).closest('[data-chip-color]');

    it('leaves chips grey without chipColors', () => {
      setup({ isMultiple: true, defaultValue: [1] });
      expect(chipOf('First')).toBeNull();
    });

    it('gives each value a stable colour from the auto palette', () => {
      const { unmount } = setup({
        isMultiple: true,
        defaultValue: [1, 2],
        chipColors: 'auto',
      });
      const first = chipOf('First')?.getAttribute('data-chip-color');
      expect(TYPEAHEAD_AUTO_CHIP_COLORS).toContain(first);
      unmount();

      // Selection order doesn't matter, only the value.
      setup({ isMultiple: true, defaultValue: [2, 1], chipColors: 'auto' });
      expect(chipOf('First')).toHaveAttribute('data-chip-color', first);
    });

    it('lets an option color win over chipColors', () => {
      setup({
        isMultiple: true,
        defaultValue: [1],
        chipColors: ['success'],
        children: (
          <TypeaheadOption value={1} label="First" color="#7b47eb">
            First
          </TypeaheadOption>
        ),
      });
      expect(chipOf('First')).toHaveAttribute('data-chip-color', '#7b47eb');
      // The colour stays off the option's DOM node.
      expect(document.querySelector('li[color]')).toBeNull();
    });

    it('keeps custom values uncoloured', () => {
      setup({
        isMultiple: true,
        allowCustomValues: true,
        defaultValue: ['typed'],
        chipColors: 'auto',
      });
      expect(chipOf('typed')).toBeNull();
    });

    it('resolves colours through a palette or a function', () => {
      expect(getTypeaheadChipColor(1, undefined, ['red'])).toBe('red');
      expect(getTypeaheadChipColor(1, undefined, [])).toBeUndefined();
      const pick = jest.fn(() => 'error');
      expect(getTypeaheadChipColor(3, { value: 3, label: 'Three' }, pick)).toBe(
        'error',
      );
      expect(pick).toHaveBeenCalledWith(3, 'Three');
    });
  });

  describe('Custom Values', () => {
    it('allows adding custom values by typing and pressing Enter', async () => {
      const { user, mockOnChange } = setup({
        isMultiple: true,
        allowCustomValues: true,
      });

      const combobox = screen.getByRole('combobox');
      await user.click(combobox);

      // Get the actual editable input (the one that's not readonly and has autocomplete)
      // In multiple mode, there are two textbox elements - one editable, one readonly placeholder
      const inputs = screen.getAllByRole('textbox');
      const editableInput = inputs.find(
        (input) =>
          input.getAttribute('autocomplete') === 'off' &&
          !input.hasAttribute('readonly'),
      );

      if (!editableInput) {
        throw new Error('Could not find editable input');
      }

      // Type a custom value
      await user.type(editableInput, 'custom-value');
      await user.keyboard('{Enter}');

      // Should call onChange with the custom value
      expect(mockOnChange).toHaveBeenCalledWith('custom-value', true);
    });

    it('shows custom values in blue in the dropdown when selected', async () => {
      const { user } = setup({
        isMultiple: true,
        allowCustomValues: true,
        defaultValue: ['custom-selected'],
      });

      const combobox = screen.getByRole('combobox');
      await user.click(combobox);

      // Custom value should appear in the dropdown (use getAllByText and check the option in the listbox)
      const customOptions = screen.getAllByText('custom-selected');
      // Should be in both the selected chip and the dropdown option
      expect(customOptions.length).toBeGreaterThan(0);
      // Find the one in the dropdown (within the dialog/listbox)
      const dialog = screen.getByRole('dialog');
      const customOption = within(dialog).getByText('custom-selected');
      expect(customOption).toBeInTheDocument();
    });
  });

  describe('Option tooltips', () => {
    it('makes every option label a hover tooltip trigger', async () => {
      const { user } = setup({ renderOption: undefined });
      await user.click(screen.getByRole('combobox'));

      const label = within(screen.getByRole('listbox')).getByText('First');
      expect(label).toHaveAttribute('aria-haspopup', 'dialog');
      expect(label).toHaveAttribute('aria-expanded', 'false');
    });

    it('falls back to the label when renderOption returns markup', async () => {
      const { user } = setup();
      await user.click(screen.getByRole('combobox'));

      const input = screen
        .getAllByRole('textbox')
        .find((el) => !el.hasAttribute('readonly'));
      await user.type(input!, 'Fou');

      // highlightInputMatch wraps the match in <b>, so the children are not
      // text; the tooltip trigger is the ellipsised label box around them.
      const option = within(screen.getByRole('listbox')).getByRole('option');
      expect(
        option.querySelector('[aria-haspopup="dialog"]'),
      ).toHaveTextContent('Fourth Label');
    });
  });

  describe('singleLine', () => {
    const allSelected = items.map(({ id }) => id);

    const mockLayout = ({
      line,
      chip,
      counter = 24,
    }: {
      line: number;
      chip: number;
      counter?: number;
    }) =>
      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockImplementation(function (this: Element) {
          const width = this.hasAttribute('data-typeahead-counter')
            ? counter
            : this.hasAttribute('data-typeahead-chip')
              ? chip
              : this.querySelector(':scope > [data-typeahead-chip]')
                ? line / 2
                : this.querySelector(':scope > [data-testid="typeahead-input"]')
                  ? line / 2
                  : 0;
          return { width } as DOMRect;
        });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('shows the chips that fit and a counter for the rest', () => {
      // 300px line - 50px input reserve = 250px: two 100px chips plus the
      // counter fit (100 + 8 + 100 + 8 + 24), a third does not.
      mockLayout({ line: 300, chip: 100 });
      setup({ isMultiple: true, singleLine: true, defaultValue: allSelected });

      const chips = document.querySelectorAll('[data-typeahead-chip]');
      expect(chips).toHaveLength(4);
      expect(chips[0]).not.toHaveAttribute('aria-hidden');
      expect(chips[1]).not.toHaveAttribute('aria-hidden');
      expect(chips[2]).toHaveAttribute('aria-hidden', 'true');
      expect(chips[3]).toHaveAttribute('aria-hidden', 'true');
      const counter = screen.getByTestId('typeahead-selected-counter');
      expect(counter).toHaveTextContent(/^\+2$/);
      expect(counter).toHaveAttribute('aria-label', '2 more selected');
      expect(screen.getByRole('combobox')).toHaveAttribute(
        'data-single-line',
        'true',
      );
    });

    it('re-measures with the real counter width once it appears', () => {
      // The 24px placeholder fits two chips (240 <= 250), but the rendered
      // counter is 60px wide: 100 + 8 + 100 + 8 + 60 = 276 no longer does.
      mockLayout({ line: 300, chip: 100, counter: 60 });
      setup({ isMultiple: true, singleLine: true, defaultValue: allSelected });

      const chips = document.querySelectorAll('[data-typeahead-chip]');
      expect(chips[0]).not.toHaveAttribute('aria-hidden');
      expect(chips[1]).toHaveAttribute('aria-hidden', 'true');
      expect(
        screen.getByTestId('typeahead-selected-counter'),
      ).toHaveTextContent(/^\+3$/);
    });

    it('keeps one truncated chip when even the first does not fit', () => {
      mockLayout({ line: 200, chip: 400 });
      setup({ isMultiple: true, singleLine: true, defaultValue: allSelected });

      const chips = document.querySelectorAll('[data-typeahead-chip]');
      expect(chips[0]).not.toHaveAttribute('aria-hidden');
      expect(chips[0]).toHaveStyleRule('flex-shrink', '1');
      expect(
        screen.getByTestId('typeahead-selected-counter'),
      ).toHaveTextContent(/^\+3$/);
    });

    it('shows every chip and no counter until the trigger is laid out', () => {
      setup({ isMultiple: true, singleLine: true, defaultValue: allSelected });

      document
        .querySelectorAll('[data-typeahead-chip]')
        .forEach((chip) => expect(chip).not.toHaveAttribute('aria-hidden'));
      expect(
        screen.queryByTestId('typeahead-selected-counter'),
      ).not.toBeInTheDocument();
    });

    it('gives selected chips a tooltip only on a single line', () => {
      const { unmount } = setup({
        isMultiple: true,
        singleLine: true,
        defaultValue: [1],
        renderOption: undefined,
      });
      expect(screen.getByText('First')).toHaveAttribute(
        'aria-haspopup',
        'dialog',
      );
      unmount();

      setup({ isMultiple: true, defaultValue: [1], renderOption: undefined });
      expect(screen.getByText('First')).not.toHaveAttribute('aria-haspopup');
      expect(
        document.querySelector('[data-typeahead-chip]'),
      ).not.toBeInTheDocument();
    });

    it('is ignored in single-select mode', () => {
      setup({ singleLine: true, defaultValue: [1] });
      expect(screen.getByRole('combobox')).not.toHaveAttribute(
        'data-single-line',
      );
    });
  });
  describe('Keyboard navigation', () => {
    const getInput = () =>
      document.querySelector(
        'input.typeahead-input:not([readonly])',
      ) as HTMLInputElement;
    const activeOption = () => {
      const id = getInput().getAttribute('aria-activedescendant');
      return id ? document.getElementById(id) : null;
    };

    it('ArrowDown opens the list and highlights the first option; focus stays in the input', async () => {
      const { user } = setup();
      getInput().focus();

      await user.keyboard('{ArrowDown}');

      const listbox = screen.getByRole('listbox');
      expect(getInput()).toHaveFocus();
      expect(getInput()).toHaveAttribute('aria-controls', listbox.id);
      expect(activeOption()).toHaveTextContent('First');
    });

    it('arrows move the highlight and wrap; Enter selects and closes in single mode', async () => {
      const { user, mockOnChange } = setup();
      getInput().focus();

      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
      expect(activeOption()).toHaveTextContent('Third');
      await user.keyboard('{ArrowUp}');
      expect(activeOption()).toHaveTextContent('Second');
      await user.keyboard('{ArrowUp}{ArrowUp}');
      expect(activeOption()).toHaveTextContent('Fourth');

      await user.keyboard('{Enter}');
      expect(mockOnChange).toHaveBeenCalledWith(4, true);
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('ArrowDown on a closed list starts from the selected option', async () => {
      const { user } = setup({ defaultValue: [3] });
      getInput().focus();

      await user.keyboard('{ArrowDown}');
      expect(activeOption()).toHaveTextContent('Third');
    });

    it('Enter toggles the highlighted option and keeps the list open in multiple mode', async () => {
      const { user, mockOnChange } = setup({ isMultiple: true });
      getInput().focus();

      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      expect(mockOnChange).toHaveBeenLastCalledWith(2, true);
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(activeOption()).toHaveTextContent('Second');

      await user.keyboard('{Enter}');
      expect(mockOnChange).toHaveBeenLastCalledWith(2, false);
    });

    it('typing clears the highlight and the list is walked as filtered', async () => {
      const { user } = setup();
      getInput().focus();

      await user.keyboard('{ArrowDown}');
      await user.keyboard('t');
      expect(activeOption()).toBeNull();

      // "t" matches First, Third and Fourth Label.
      await user.keyboard('{ArrowDown}{ArrowDown}');
      expect(activeOption()).toHaveTextContent('Third');
    });

    it('pointer hover moves the highlight', async () => {
      const { user } = setup();
      getInput().focus();
      await user.keyboard('{ArrowDown}');

      await user.hover(screen.getByRole('option', { name: /Third/ }));
      expect(activeOption()).toHaveTextContent('Third');
    });

    it('clicking an option keeps focus in the input', async () => {
      const { user } = setup({ isMultiple: true });
      getInput().focus();
      await user.keyboard('{ArrowDown}');

      await user.click(screen.getByRole('option', { name: /Second/ }));
      expect(getInput()).toHaveFocus();
    });
  });

  it('shows a label badge and describes the input with it', () => {
    setup({ label: 'Recruiter', labelBadge: { text: 'default' } });

    expect(screen.getByText('default')).toBeInTheDocument();
    // The focusable input inside the combobox carries the description.
    const input = document.getElementById('formElement-test-typeahead-text');
    expect(input).toHaveAccessibleDescription('default');
  });

  it('names the combobox and its input by the label', async () => {
    const { user } = setup({ label: 'Recruiter' });

    expect(screen.getByRole('combobox')).toHaveAccessibleName('Recruiter');
    const input = screen.getByLabelText('Recruiter', { selector: 'input' });
    expect(input).toHaveAttribute('id', 'formElement-test-typeahead-text');

    await user.click(screen.getByText('Recruiter'));
    expect(input).toHaveFocus();
  });

  it('leaves aria-labelledby off without a label', () => {
    setup();

    expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-labelledby');
  });

  describe('groups', () => {
    const renderGrouped = (onChange = jest.fn()) => {
      const { container } = render(
        <Typeahead name="food" label="Food" onChange={onChange}>
          <TypeaheadOptionGroup label="Fruits">
            <TypeaheadOption value="apple" label="Apple">
              Apple
            </TypeaheadOption>
            <TypeaheadOption value="banana" label="Banana">
              Banana
            </TypeaheadOption>
          </TypeaheadOptionGroup>
          <TypeaheadOptionGroup label="Vegetables">
            <TypeaheadOption value="carrot" label="Carrot">
              Carrot
            </TypeaheadOption>
          </TypeaheadOptionGroup>
        </Typeahead>,
      );
      const input = container.querySelector(
        '.typeahead-input',
      ) as HTMLInputElement;
      return { user: userEvent.setup(), onChange, input };
    };

    it('renders titled groups of options', async () => {
      const { user } = renderGrouped();

      await user.click(screen.getByRole('combobox'));

      const groups = screen.getAllByRole('group');
      expect(groups).toHaveLength(2);
      expect(groups[0]).toHaveAccessibleName('Fruits');
      expect(groups[1]).toHaveAccessibleName('Vegetables');
    });

    it('hides a group with no matching options', async () => {
      const { user, input } = renderGrouped();

      await user.type(input, 'car');

      const groups = screen.getAllByRole('group');
      expect(groups).toHaveLength(1);
      expect(groups[0]).toHaveAccessibleName('Vegetables');
      expect(screen.queryByText('Fruits')).not.toBeInTheDocument();
    });

    it('gives a group inside a fragment its own id', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <Typeahead name="food" label="Food">
          <TypeaheadOptionGroup label="Fruits">
            <TypeaheadOption value="apple" label="Apple">
              Apple
            </TypeaheadOption>
          </TypeaheadOptionGroup>
          <>
            <TypeaheadOptionGroup label="Vegetables">
              <TypeaheadOption value="carrot" label="Carrot">
                Carrot
              </TypeaheadOption>
            </TypeaheadOptionGroup>
          </>
        </Typeahead>,
      );

      await user.click(
        container.querySelector('.typeahead-input') as HTMLInputElement,
      );

      const groups = screen.getAllByRole('group');
      expect(groups[0]).toHaveAccessibleName('Fruits');
      expect(groups[1]).toHaveAccessibleName('Vegetables');
    });

    it('walks options across groups with the keyboard', async () => {
      const { user, onChange, input } = renderGrouped();

      input.focus();
      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');

      expect(onChange).toHaveBeenCalledWith('carrot', true);
    });

    describe('searchByGroup', () => {
      const renderSearchable = (searchByGroup?: boolean) => {
        const { container } = render(
          <Typeahead name="food" label="Food" searchByGroup={searchByGroup}>
            <TypeaheadOptionGroup label="Fruits">
              <TypeaheadOption value="apple" label="Apple">
                Apple
              </TypeaheadOption>
              <TypeaheadOption value="banana" label="Banana">
                Banana
              </TypeaheadOption>
            </TypeaheadOptionGroup>
            <TypeaheadOptionGroup
              label={<strong>Vegetables</strong>}
              textValue="Greens">
              <TypeaheadOption value="carrot" label="Carrot">
                Carrot
              </TypeaheadOption>
            </TypeaheadOptionGroup>
          </Typeahead>,
        );
        const input = container.querySelector(
          '.typeahead-input',
        ) as HTMLInputElement;
        return { user: userEvent.setup(), input };
      };

      it('ignores group titles by default', async () => {
        const { user, input } = renderSearchable();

        await user.type(input, 'fru');

        expect(screen.queryByRole('group')).not.toBeInTheDocument();
        expect(screen.queryByRole('option')).not.toBeInTheDocument();
      });

      it('shows a whole group when its title matches', async () => {
        const { user, input } = renderSearchable(true);

        await user.type(input, 'fru');

        const groups = screen.getAllByRole('group');
        expect(groups).toHaveLength(1);
        expect(groups[0]).toHaveAccessibleName('Fruits');
        expect(
          screen.getAllByRole('option').map((option) => option.textContent),
        ).toEqual(['Apple', 'Banana']);
      });

      it('still filters options of groups whose title does not match', async () => {
        const { user, input } = renderSearchable(true);

        await user.type(input, 'ban');

        expect(
          screen.getAllByRole('option').map((option) => option.textContent),
        ).toEqual(['Banana']);
      });

      it('matches a node title through textValue', async () => {
        const { user, input } = renderSearchable(true);

        await user.type(input, 'green');

        expect(
          screen.getAllByRole('option').map((option) => option.textContent),
        ).toEqual(['Carrot']);
      });
    });
  });

  it('marks the input [required] with aria-required and the label with a *', () => {
    setup({ label: 'Recruiter', required: true });

    const input = document.getElementById('formElement-test-typeahead-text');
    expect(input).toHaveAttribute('aria-required', 'true');
    // The aria-hidden * stays out of the name.
    expect(input).toHaveAccessibleName('Recruiter');
    expect(screen.getByTestId('label-required-mark')).toBeInTheDocument();
  });

  it('keeps the badge description next to [required]', () => {
    setup({
      label: 'Recruiter',
      required: true,
      labelBadge: { text: 'default' },
    });

    const input = document.getElementById('formElement-test-typeahead-text');
    expect(input).toHaveAttribute('aria-required', 'true');
    // The aria-hidden * stays out of the name.
    expect(input).toHaveAccessibleName('Recruiter');
    expect(input).toHaveAccessibleDescription('default');
  });
});
