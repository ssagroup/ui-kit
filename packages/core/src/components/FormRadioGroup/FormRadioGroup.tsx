import { useController } from 'react-hook-form';
import type { FieldValues } from 'react-hook-form';

import RadioGroup from '@components/RadioGroup';

import { FormRadioGroupProps } from './types';
import { ChangeEvent } from 'react';

const FormRadioGroup = <T extends FieldValues>({
  name,
  isRequired = false,
  control,
  children,
  value,
  ...props
}: FormRadioGroupProps<T>) => {
  const { field } = useController<T>({
    control,
    name,
    rules: { required: isRequired },
  });

  return (
    <RadioGroup
      name={field.name}
      onChange={(value) => {
        field.onChange(value as unknown as ChangeEvent);
      }}
      isRequired={isRequired}
      {...props}
      // The form owns the value; an explicit `value` still wins so callers that
      // worked around the old unwired group keep working.
      value={value ?? field.value}>
      {children}
    </RadioGroup>
  );
};

export default FormRadioGroup;
