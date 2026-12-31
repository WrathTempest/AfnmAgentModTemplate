import type { VideoDiagnostics } from './videoDiagnostics';
import type { PerformanceCaptureAPI } from './performanceCapture';
import type { BugReportResponse } from '../components/hooks/analytics/types';

export interface CustomImagesAPI {
  /**
   * Reads the given custom image files from disk and returns them as base64
   * data URLs, keyed by slot name (idle, hit, support, defensive, utility,
   * offensive, aggressive).  Missing or unreadable files are omitted.
   */
  readForSubmission: (slots: Record<string, string>) => Promise<Record<string, string>>;
}

export interface RosterImagesAPI {
  /** Returns the subset of the given content hashes already in the local cache. */
  cachedHashes: (hashes: string[]) => Promise<string[]>;
  /** Stores one downloaded roster image in the local cache, keyed by its hash. */
  save: (hash: string, bytes: Uint8Array) => Promise<boolean>;
}

export interface PatreonAuthStatus {
  authorized: boolean;
  needsLogin: boolean;
  error?: string;
  /** Patreon user ID for the authenticated user, if available. */
  userId?: string;
}

export interface PatreonAPI {
  checkAuth: () => Promise<PatreonAuthStatus>;
  startAuth: () => Promise<PatreonAuthStatus>;
  cancelAuth: () => Promise<void>;
  clearAuth: () => Promise<void>;
  /** Returns the stored OAuth access token for server-side verification. */
  getAccessToken: () => Promise<{ token: string | null }>;
}

export interface DiscordAuthStatus {
  authorized: boolean;
  needsLogin: boolean;
  /** A stored token failed to refresh, independent of build entitlement. */
  refreshFailed?: boolean;
  error?: string;
  /** Discord user ID (Snowflake) for the authenticated user, if available. */
  userId?: string;
  /** Discord display name (global name, falling back to username) for the
   *  authenticated user, if available. Used to credit bug reporters. */
  username?: string;
}

export interface DiscordAPI {
  checkAuth: () => Promise<DiscordAuthStatus>;
  startAuth: () => Promise<DiscordAuthStatus>;
  cancelAuth: () => Promise<void>;
  clearAuth: () => Promise<void>;
  /** Returns the stored OAuth access token for server-side verification. */
  getAccessToken: () => Promise<{ token: string | null }>;
}

/** Everything about a filed report except the archive itself. Captured when the
 *  player hits send, so a report that only uploads on a later launch still
 *  carries the session and time it was actually written in. */
export interface BugReportMeta {
  appVersion?: string;
  platform?: string;
  timestamp: number;
  category: string;
  screen: string;
  description: string;
  language: string;
  characterId: string;
  sessionId: string;
  /** Whether this report should also be mirrored to the public Discord bug forum.
   *  Optional so reports queued by older builds retain the previous default. */
  postToDiscord?: boolean;
  discordUsername?: string;
}

/** Small queue entry. The archive stays in the main process throughout upload. */
export interface PendingBugReport extends BugReportMeta {
  /** Unique id, and the pending file's name on disk. */
  id: string;
}

export interface BugReportUploadRequest {
  id: string;
  playerId: string;
  appVersion: string;
  platform: string;
  discordAccessToken?: string;
}

export interface BugReportQueueRequest {
  videoDiagnostics?: VideoDiagnostics;
  /** The composited (screenshot + annotations) image bytes, or null if capture
   *  failed. Embedded as screenshot.<screenshotExt> when present. */
  screenshot: Uint8Array | null;
  /** Format of `screenshot`: 'webp' for the composited export, 'jpg' when that
   *  failed and the raw capture is being sent instead. */
  screenshotExt: 'webp' | 'jpg';
  /** Serialised Redux state, i.e. the current save. Embedded as save.json when
   *  available. */
  stateJson: string | null;
  meta: BugReportMeta;
}

export interface BugReportAPI {
  /**
   * Captures the current renderer surface as a JPEG, returned as a Buffer
   * (serialised as Uint8Array across IPC). Renderer dialogs must be closed
   * before calling or the screenshot will include the dialog itself.
   */
  captureScreenshot: () => Promise<Uint8Array | null>;
  /**
   * Zips the save and screenshot and writes the report to the pending folder,
   * returning its id. Zipping and base64-encoding live in main so neither
   * stalls the renderer's main thread and the archive never crosses IPC; the
   * renderer owns the retry schedule.
   */
  queueReport: (request: BugReportQueueRequest) => Promise<{ id: string } | null>;
  /** Every report still waiting to be accepted by the server, oldest first. */
  listPendingReports: () => Promise<PendingBugReport[]>;
  /** Reads and posts the archive in main, returning only the small server result. */
  uploadPendingReport: (request: BugReportUploadRequest) => Promise<BugReportResponse>;
  /** Drops a report once the server has confirmed it. */
  clearPendingReport: (id: string) => Promise<void>;
}

export interface ElectronAPI {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  invoke: (channel: string, ...args: any[]) => Promise<any>;
}

/** Metadata extracted from save files for quick listing */
export interface SaveMetadata {
  playerName: string;
  forename?: string;
  surname?: string;
  characterCreated: boolean;
  realm: string;
  realmProgress: string;
  age: number;
  createdAt: number;
  lastPlayed?: number;
  playtime: number;
  version: string;
  mods: { id: string; name: string }[];
  sex?: string;
  customImagePath?: string;
  imageIndex?: number;
  imageId?: string;
  location?: string;
  screen?: string;
  expeditionName?: string;
}

/** Save file info returned by listSaves */
export interface SaveFileInfo {
  name: string;
  lastModified: number;
  size: number;
  metadata: SaveMetadata | null;
}

/** Backup file info returned by discoverSaveBackups */
export interface BackupFileInfo {
  name: string;
  lastModified: number;
  metadata: SaveMetadata | null;
}

export interface MyFS {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  writeError: (error: any) => Promise<any>;
  readCurrentLog: () => Promise<string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  saveErrorZip: (state: any, actionLog: any) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  writeSaveBackup: (folder: string, file: string, json: any) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  discoverSaveBackupFolders: () => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  discoverSaveBackups: (folder: string) => Promise<BackupFileInfo[]>;
  backupFolderExists: (folder: string) => Promise<boolean>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readSaveBackup: (folder: string, file: string) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  exportSave: (folder: string) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  exportSaveFile: (saveName: string) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  importSaveBackup: () => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  importSaveDirect: () => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  writeFile: (path: string, data: any) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  openFile: () => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readFile: (path: string) => Promise<any>;
  fileExists: (path: string) => Promise<boolean>;
  getModZip: (installPath: string) => Promise<string | null>;
  readCacheFile: (name: string) => Promise<string | null>;
  writeCacheFile: (name: string, data: string) => Promise<void>;
  /**
   * Reads the user's sticky-state file (keybinds, settings, etc.) from the
   * saves folder. Lives in the saves folder (not the cache folder) so it is
   * included in Steam Cloud sync of the saves folder. The save browser
   * filters this file out of its listing.
   */
  readStickyState: () => Promise<string | null>;
  /** Writes the user's sticky-state file in the saves folder. */
  writeStickyState: (data: string) => Promise<boolean>;
  readPlayerMetrics: () => Promise<string | null>;
  writePlayerMetrics: (data: string) => Promise<void>;
  onFlushPlayerMetrics: (handler: () => Promise<void>) => () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  writeSave: (saveName: string, saveData: string) => Promise<boolean>;
  writeSaveWithHistory: (saveName: string, saveData: string) => Promise<string[] | false>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readSave: (saveName: string) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  deleteSave: (saveName: string) => Promise<any>;
  deleteBackupFolder: (folderName: string) => Promise<boolean>;
  listSaves: () => Promise<SaveFileInfo[]>;
  readMods: () => Promise<string[]>;
  openModsFolder: () => Promise<void>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  extractMod: (modZipPath: string) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readModContent: (extractedPath: string) => Promise<any>;
  readModTranslations: (extractedPath: string) => Promise<{
    success: boolean;
    translations?: Array<{ language: string; data: Record<string, unknown> }>;
    template?: Record<string, unknown>;
    error?: string;
  }>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cleanupUnusedModFolders: (activeModNames: string[]) => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readFighterImports: () => Promise<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  saveFighterImport: (filename: string, data: any) => Promise<any>;
  openFighterImportsFolder: () => Promise<unknown>;
  selectCustomImage: () => Promise<string | null>;
  saveBase64AsCustomImage: (base64Data: string) => Promise<string | null>;
  readGlobalModFlags: () => Promise<Record<string, number>>;
  writeGlobalModFlag: (flags: Record<string, number>) => Promise<boolean>;
}

export interface GameStore {
  dispatch: (action: unknown) => unknown;
  getState: () => unknown;
  originalDispatch: (action: unknown) => unknown;
  subscribe: (listener: () => void) => () => void;
}

export interface ModSaveAPI {
  makeSave: (filename: string) => Promise<void>;
  loadSave: (filename: string) => Promise<void>;
  listSaves: () => Promise<BackupFileInfo[]>;
}

declare global {
  interface Window {
    gameDiagnostics?: { recordAction: (message: string) => void };
    cursorAPI?: { setEnabled: (enabled: boolean) => void };
    electronAPI: ElectronAPI;
    myFS: MyFS;
    patreonAPI: PatreonAPI;
    discordAPI: DiscordAPI;
    customImagesAPI?: CustomImagesAPI;
    rosterImagesAPI?: RosterImagesAPI;
    bugReportAPI?: BugReportAPI;
    performanceCaptureAPI?: PerformanceCaptureAPI;
    gameStore?: GameStore;
    __modSaveAPI?: ModSaveAPI;
    /**
     * Whether the Redux store is currently available globally.
     * True when a save is loaded and the game is running.
     * False on the main menu before any save is loaded.
     * Use this to gate global settings that need Redux state vs. UI-only settings.
     */
    hasRedux?: boolean;
  }

  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        webview: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
          src?: string;
          webpreferences?: string;
          allowpopups?: string;
          nodeintegration?: string;
          partition?: string;
        };
      }
    }
  }
}
