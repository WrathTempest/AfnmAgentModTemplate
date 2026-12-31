import React, { useContext } from 'react';
import { Realm, RealmProgress } from '../../../types/realm';
import { ScreenType } from '../../../types/GameScreen';

export const progressionFunnelEventsToIgnore: string[] = [
  'combatTutorial',
  'cultivationTutorial',
  'healerTutorial',
  'inventoryTutorial',
  'manualPavilionTutorial',
  'missionHallTutorial',
  'setStanceTutorial',
];

export interface AnalyticsContextProps {
  analyticsConsent: boolean;
  setAnalyticsConsent: (val: boolean) => void;

  addErrorEvent: (message: string) => void;

  addDesignEvent: (
    eventName: string[],
    props?: Record<
      string,
      string | number | boolean | string[] | Record<string, number> | undefined
    >,
  ) => void;

  addProgressionEvent: (eventName: string[], age: number, playtime: number, name?: string) => void;

  addDeathEvent: (realm: Realm, realmProgress: RealmProgress, age: number) => void;

  // Screen and engagement tracking
  trackScreenView: (screen: ScreenType) => void;

  trackScreenTime: (
    screen: ScreenType,
    activeTimeMs: number,
    totalTimeMs: number,
    interactionCount: number,
  ) => void;
}

export const AnalyticsContext = React.createContext<AnalyticsContextProps>(
  {} as AnalyticsContextProps,
);

export const useAnalytics = () => {
  const analyticsContext = useContext(AnalyticsContext);
  return analyticsContext;
};
