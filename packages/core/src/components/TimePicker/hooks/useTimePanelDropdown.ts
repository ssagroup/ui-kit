import { KeyboardEvent, RefObject, useRef, useState } from 'react';

interface UseTimePanelDropdownOptions {
  disabled: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onOpen?: () => void;
  onClose?: () => void;
}

/**
 * Open state and keyboard wiring shared by the fields that drop down a
 * `TimePanel` (TimePicker, DurationField): ArrowDown in the input opens the
 * panel and focuses its first column, Escape/Enter close it, and tabbing out
 * of the portalled panel returns to the input.
 *
 * @internal
 */
export const useTimePanelDropdown = ({
  disabled,
  inputRef,
  onOpen,
  onClose,
}: UseTimePanelDropdownOptions) => {
  const [isOpen, setIsOpenState] = useState(false);
  // Bumped on every keyboard request to focus the columns, so a second
  // ArrowDown while open still moves focus; 0 = opened by mouse.
  const [focusRequest, setFocusRequest] = useState(0);
  // Escape reaches both the input's handler and the popover's dismiss in one
  // event; the ref sees the first close, so onClose fires once.
  const isOpenRef = useRef(false);

  const setOpen = (next: boolean, withPanelFocus = false) => {
    if (next === isOpenRef.current || (next && disabled)) return;
    isOpenRef.current = next;
    setFocusRequest((current) => (next && withPanelFocus ? current + 1 : 0));
    setIsOpenState(next);
    if (next) {
      onOpen?.();
    } else {
      onClose?.();
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (isOpen) {
        setFocusRequest((current) => current + 1);
      } else {
        setOpen(true, true);
      }
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'Enter' && isOpen) {
      setOpen(false);
    }
  };

  const closeAndRefocus = () => {
    setOpen(false);
    inputRef.current?.focus();
  };

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' || event.key === 'Enter') {
      event.preventDefault();
      closeAndRefocus();
      return;
    }
    if (event.key === 'Tab') {
      // The panel is portalled to the end of <body>, so tabbing out of it
      // would skip the rest of the page; return to the field instead.
      const columns = Array.from(
        event.currentTarget
          .closest('[data-time-panel]')
          ?.querySelectorAll<HTMLElement>('[role=listbox]') ?? [],
      );
      const index = columns.indexOf(event.currentTarget);
      const leaving = event.shiftKey
        ? index <= 0
        : index === columns.length - 1;
      if (leaving) {
        event.preventDefault();
        closeAndRefocus();
      }
    }
  };

  return {
    isOpen,
    setOpen,
    focusRequest,
    handleInputKeyDown,
    handlePanelKeyDown,
  };
};
