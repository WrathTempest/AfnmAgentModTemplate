export interface AnalyticsEvent {
  // Identifiers
  playerId: string;
  characterId: string;
  sessionId: string;

  // Temporal
  timestamp: number;

  // Event name (becomes collection path when split on :)
  eventName: string;

  // Context
  realm?: string;
  realmProgress?: string;
  age?: number;
  playtimeMins?: number;

  // Metadata
  appVersion: string;
  platform: string;

  // Event-specific data (can include nested objects for consolidated events)
  props?: Record<string, string | number | boolean | Record<string, string | number | boolean>>;
}

export interface AnalyticsServiceConfig {
  endpoint: string;
  apiKey: string;
  batchSize: number;
  flushIntervalMs: number;
  maxRetries: number;
  enabled: boolean;
}

export interface BatchResponse {
  success: boolean;
  eventCount?: number;
  eventIds?: string[];
  error?: string;
}

export interface CrashReportResponse {
  success: boolean;
  crashId?: string;
  gcsPath?: string;
  error?: string;
}

export interface CrashReportData {
  playerId: string;
  characterId: string;
  sessionId: string;
  timestamp: number;
  appVersion: string;
  platform: string;
  errorMessage: string;
  errorStack: string;
  screen: string;
  // Base64 encoded gzip compressed data
  compressedState: string;
  compressedActionLog: string;
  compressedConsoleLog?: string;
}

export interface BugReportResponse {
  success: boolean;
  bugReportId?: string;
  gcsPath?: string;
  discordThreadId?: string;
  error?: string;
  /** True when the server refused the report in a way that retrying cannot fix
   *  (a 4xx that is not a timeout or a rate limit). The uploader drops such a
   *  report instead of retrying it forever. Absent for network failures and
   *  server errors, which are worth another go. */
  permanent?: boolean;
}

export interface BugReportData {
  /** Stable client-generated ID, making upload and Discord creation retry-safe. */
  reportId: string;
  playerId: string;
  characterId: string;
  sessionId: string;
  timestamp: number;
  appVersion: string;
  platform: string;
  category: string;
  screen: string;
  /** The player's active in-game language code (e.g. 'en', 'ru', 'zh-CN'), so translation
   *  reports can be routed to the right language. Defaults to 'en'. */
  language: string;
  /** Base64-encoded zip bytes retained in Electron main. The cloud function stores
   *  the zip as-is. No extra compression needed since zip already deflates. */
  zipBase64: string;
  description: string;
  /** Whether the server-side monitor should mirror the issue to Discord. */
  postToDiscord?: boolean;
  /** Short-lived connected-account credential, verified and discarded server-side. */
  discordAccessToken?: string;
  /** Discord display name of the reporter, when they connected their account
   *  in the reporter so the fixed report can be credited to them. Omitted when
   *  the player did not connect Discord. */
  discordUsername?: string;
}
