import { useForm } from 'react-hook-form';
import userEvent from '@testing-library/user-event';
import Radio from '@components/Radio';
import FormRadioGroup from './FormRadioGroup';

describe('FormRadioGroup', () => {
  type TestFormValues = {
    tree: string;
  };

  const TestForm = ({
    onFormSubmit,
    ...props
  }: {
    onFormSubmit: (data: TestFormValues) => void;
    isRequired?: boolean;
    value?: string;
    defaultValues?: TestFormValues;
  }) => {
    const { defaultValues, ...groupProps } = props;
    const { control, handleSubmit, reset } = useForm<TestFormValues>({
      defaultValues,
    });
    const onSubmit = handleSubmit((data) => onFormSubmit(data));

    return (
      <form onSubmit={onSubmit}>
        <FormRadioGroup<TestFormValues>
          name="tree"
          control={control}
          {...groupProps}>
          <Radio id="radio1" value="oak" text="Oak" />
          <Radio id="radio2" value="spruce" text="Spruce" />
          <Radio id="radio3" value="chestnut" text="Chestnut" />
        </FormRadioGroup>

        <input type="submit" />
        <button type="button" onClick={() => reset({ tree: 'chestnut' })}>
          reset
        </button>
      </form>
    );
  };

  it('Renders and is connected to the form', async () => {
    const user = userEvent.setup();
    const onMockFormSubmit = jest.fn();

    const { getAllByRole, getByText } = render(
      <TestForm onFormSubmit={onMockFormSubmit} isRequired={false} />,
    );

    const radioEls = getAllByRole('radio');
    expect(radioEls.length).toBe(3);

    for (const radioEl of radioEls) {
      expect(radioEl).not.toBeChecked();
    }

    const submitEl = document.querySelector('input[type="submit"]');

    await user.click(
      getByText('Spruce').closest('label') as never as HTMLLabelElement,
    );
    await user.click(submitEl as HTMLInputElement);

    expect(onMockFormSubmit).toBeCalledWith({ tree: 'spruce' });

    expect((getAllByRole('radio')[1] as HTMLInputElement)?.checked).toBe(true);
  });

  it('Renders with default value', () => {
    const { getAllByRole } = render(
      <TestForm onFormSubmit={jest.fn()} defaultValues={{ tree: 'oak' }} />,
    );

    const radioEls = getAllByRole('radio');
    expect(radioEls.length).toBe(3);
    expect(radioEls[0]).toBeChecked();
  });

  it('Reflects form reset', async () => {
    const user = userEvent.setup();
    const { getAllByRole, getByText } = render(
      <TestForm onFormSubmit={jest.fn()} defaultValues={{ tree: 'oak' }} />,
    );

    await user.click(getByText('reset'));

    expect(getAllByRole('radio')[2]).toBeChecked();
  });

  it('Stays clickable when value is passed as undefined', async () => {
    const user = userEvent.setup();
    const { getAllByRole, getByText } = render(
      <TestForm onFormSubmit={jest.fn()} value={undefined} />,
    );

    await user.click(getByText('Spruce'));

    expect(getAllByRole('radio')[1]).toBeChecked();
  });
});
