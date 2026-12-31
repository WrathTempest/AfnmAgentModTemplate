import React from 'react';
import { ModMetadata } from '../types/mod';

export interface ModLogEntry {
  type: string;
  title: string;
  icon: string;
  message: string;
  data?: unknown[];
  timestamp: Date;
}

export interface LoadedModEntry extends ModMetadata {
  /** Filename-based mod identifier, used to look up options in the registry */
  modName: string;
  /** Workshop title or user-configured name, overrides metadata name if set */
  displayName?: string;
  /** Whether this mod came from Steam Workshop */
  isWorkshop?: boolean;
  /** Log entries describing what the mod changed */
  output?: ModLogEntry[];
}

export interface FailedModEntry {
  modName: string;
  output: ModLogEntry[];
}

export interface ModLoaderContextProps {
  loadedMods: LoadedModEntry[];
  failedMods: FailedModEntry[];
  showModLoad: boolean;
  setShowModLoad: (show: boolean) => void;
}

export const ModLoaderContext = React.createContext<ModLoaderContextProps>({
  loadedMods: [],
  failedMods: [],
  showModLoad: false,
  setShowModLoad: () => undefined,
});
