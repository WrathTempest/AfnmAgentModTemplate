import { createContext } from 'react';
import type { SaveLoadErrorDetails } from '../../../util/saveLoadError';

export const BugReportBattleScreenContext = createContext(false);

export interface SaveLoadFailureReport extends SaveLoadErrorDetails {
  saveName: string;
}

export interface BugReportContextValue {
  reportQueued?: () => void;
  reportSaveLoadFailure: (failure: SaveLoadFailureReport) => void;
}

export const BugReportContext = createContext<BugReportContextValue>({
  reportSaveLoadFailure: () => {},
});
