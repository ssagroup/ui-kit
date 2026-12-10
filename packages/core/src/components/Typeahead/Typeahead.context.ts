import * as React from 'react';
import { FieldValues, UseFormReturn } from 'react-hook-form';
import { UseTypeaheadResult } from './useTypeahead';

export const TypeaheadContext = React.createContext<UseTypeaheadResult>({
  optionsWithKey: {},
  isMultiple: false,
  singleLine: false,
  chipColors: undefined,
  selectedItems: [],
  typeaheadId: '',
  labelId: undefined,
  firstSuggestion: '',
  inputRef: { current: null },
  triggerRef: { current: null },
  isOpen: false,
  className: undefined,
  startIcon: null,
  endIcon: null,
  startIconClassName: undefined,
  endIconClassName: undefined,
  name: '',
  inputName: '',
  inputValue: '',
  validationSchema: {},
  status: 'basic',
  isDisabled: false,
  listId: '',
  menuItems: [],
  activeValue: null,
  setActiveValue: () => {
    /* no-op */
  },
  inputAriaProps: {
    'aria-controls': undefined,
    'aria-activedescendant': undefined,
  },
  customOptionValue: null,
  handleOptionAction: () => {
    /* no-op */
  },
  handleChange: () => {
    /* no-op */
  },
  placeholder: '',
  useFormResult: {} as UseFormReturn<FieldValues>,
  error: undefined,
  setValue: () => {
    /* no-op */
  },
  register: () => {
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
    return {} as any;
  },
  onChange: () => {
    /* no-op */
  },
  handleClearAll: () => {
    /* no-op */
  },
  handleInputClick: () => {
    /* no-op */
  },
  handleInputKeyDown: () => {
    /* no-op */
  },
  handleInputChange: () => {
    /* no-op */
  },
  handleOpenChange: () => {
    /* no-op */
  },
  handleRemoveSelectedClick: () => () => {
    /* no-op */
  },
});

export const useTypeaheadContext = (): UseTypeaheadResult =>
  React.useContext(TypeaheadContext);
