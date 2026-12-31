import { DependencyList, useEffect } from 'react';
import { useAnalytics } from './analytics/AnalyticsContext';

export const useErrorHandlingEffect = (effect: () => void, deps: DependencyList) => {
  const analytics = useAnalytics();

  useEffect(() => {
    try {
      effect();
    } catch (err) {
      console.error(err);
      analytics.addErrorEvent(JSON.stringify(err));
    }
  }, deps);
};
