import { RootState } from '../../..';
import { ReportAnalyticsStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';

export const handleAnalytics = (
  state: RootState,
  nextEvent: ReportAnalyticsStep,
  flags: Record<string, number>,
): boolean => {
  const analyticsEvent = { ...nextEvent };
  if (analyticsEvent.value) {
    analyticsEvent.computedValue = evalExpWithCatch(analyticsEvent.value, flags, 1);
  }

  state.gameEvent.analyticsToReport = [
    ...(state.gameEvent.analyticsToReport ?? []),
    analyticsEvent,
  ];

  return true;
};
