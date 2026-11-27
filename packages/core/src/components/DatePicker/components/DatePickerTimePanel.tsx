import { DateTime } from 'luxon';
import { TimePanel } from '@components/TimePicker/components/TimePanel';
import { TimeParts } from '@components/TimePicker/types';
import { useDatePickerContext } from '../useDatePickerContext';
import { DEFAULT_MINUTE_STEP } from '../constants';

const toParts = (dateTime: DateTime): TimeParts => ({
  hour: dateTime.hour,
  minute: dateTime.minute,
  second: 0,
});

/**
 * Hours and minutes columns shown beside the calendar when `showTimePicker`
 * is set, matching the Figma `Day & Time Picker` pop-up. Renders the shared
 * TimePanel, so it behaves like TimePicker's dropdown: each column scrolls on
 * its own and puts its selected value in the top row.
 */
export const DatePickerTimePanel = () => {
  const {
    dateTime,
    calendarViewDateTime,
    minuteStep = DEFAULT_MINUTE_STEP,
    setTime,
  } = useDatePickerContext();

  const value = dateTime?.isValid ? toParts(dateTime) : undefined;
  // What `setTime` builds on while no time is picked yet, so the first pick
  // keeps the other column as it would have been.
  const referenceValue = toParts(calendarViewDateTime ?? DateTime.now());

  return (
    <TimePanel
      value={value}
      referenceValue={referenceValue}
      onChange={({ hour, minute }) => setTime?.({ hour, minute })}
      format="HM"
      hourCycle={24}
      minuteStep={minuteStep}
      // The calendar beside it already pads the left edge; the bottom padding
      // leaves 8 rows in view, as in Figma.
      css={{ height: '100%', padding: '24px 24px 24px 0' }}
      data-testid="datepicker-time-panel"
    />
  );
};
