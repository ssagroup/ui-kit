import { InputHTMLAttributes } from 'react';
import { useTheme } from '@emotion/react';
import Input from '@components/Input';
import Button from '@components/Button';
import Icon from '@components/Icon';
import { useTypeaheadContext } from '@components';
import * as S from '../styles';

export const SingleTrigger = () => {
  const context = useTypeaheadContext();
  const theme = useTheme();
  const typeaheadInputAdditionalProps: InputHTMLAttributes<HTMLInputElement> =
    {};
  if (
    !context.selectedItems.length &&
    !context.inputValue &&
    !!context.placeholder
  ) {
    typeaheadInputAdditionalProps.placeholder = context.placeholder;
  }

  return (
    <S.TypeaheadInputsGroupWrapper isOpen={context.isOpen}>
      {/* Rendered when disabled too: it is what shows the selected label. */}
      <Input
        name={context.inputName}
        status={'custom'}
        disabled={context.isDisabled}
        validationSchema={context.validationSchema}
        inputProps={{
          onClick: context.handleInputClick,
          onKeyDown: context.handleInputKeyDown,
          ...context.inputAriaProps,
          onChange: context.handleInputChange,
          value: context.inputValue,
          autoComplete: 'off',
          className: ['typeahead-input', S.TypeaheadInput(theme)].join(' '),
        }}
        wrapperClassName={S.TypeaheadInputWrapper}
        ref={context.inputRef}
      />
      <input
        type="text"
        data-testid="typeahead-input"
        aria-hidden={context.isOpen}
        readOnly
        value={context.firstSuggestion}
        tabIndex={-1}
        disabled={context.isDisabled}
        className={[
          'typeahead-input',
          S.TypeaheadInput(theme),
          S.TypeaheadInputPlaceholder(theme),
        ].join(' ')}
        {...typeaheadInputAdditionalProps}
      />
      {!context.isDisabled && context.selectedItems.length ? (
        <Button
          variant="tertiary"
          data-testid="remove-all-button"
          endIcon={<Icon name="cross" size={8} tooltip="Remove" />}
          css={{
            padding: '0 10px',
            marginRight: 4,
            position: 'absolute',
            right: -28,
            zIndex: 10,
          }}
          onClick={context.handleClearAll}
        />
      ) : null}
    </S.TypeaheadInputsGroupWrapper>
  );
};
