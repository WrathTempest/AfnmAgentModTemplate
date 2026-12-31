import {
  AnalyticsEvent,
  AnalyticsServiceConfig,
  BatchResponse,
  CrashReportResponse,
  CrashReportData,
  BugReportResponse,
} from './types';
import type { PendingBugReport } from '../../../types/electron';
import { getGA4Service, initializeGA4Service, GA4_EVENTS, DUAL_TRACK_EVENTS } from './GA4Service';
import { crashReportEndpoint } from './analyticsConfig';
import { gzip } from 'pako';

const OFFLINE_QUEUE_KEY = 'analyticsOfflineQueue';
const PLAYER_ID_KEY = 'analyticsPlayerId';
const MAX_OFFLINE_EVENTS = 1000;
const PROFILE_SENT_DATE_KEY = 'analyticsPlayerProfileDate';
const PROFILE_SENT_LANG_KEY = 'analyticsPlayerProfileLang';

// Events that only go to Firestore (too complex for GA4's 25 param limit)
// NOTE: Many events have been consolidated to reduce storage costs:
// - schoolUsage, techniqueUsage, actionUsage, masteryUsage, equipment now sent as single events
// - auctionItemWon consolidated into auctionComplete
// - stoneCuttingItemWon consolidated into stoneCuttingComplete
// - pillarGrid physicalStat/socialStat/combatBuff/craftingBuff consolidated into single pillarGrid event
const FIRESTORE_ONLY_EVENTS = new Set([
  'month', // month:stats has 20+ params
  'stanceUsage',
  'schoolUsage', // Single event with Record<string, number>
  'techniqueUsage', // Single event with Record<string, number>
  'actionUsage', // Single event with Record<string, number>
  'masteryUsage', // Single event with Record<string, number>
  'equipment', // Single event with all equipment
  'pillarGrid', // Single event with all stats and buffs
  'trainingGround',
  'auctionComplete', // Includes itemsWon and itemsSold
  'stoneCuttingComplete', // Includes itemsWon
  'mysticKeyComplete',
  'DualCultivation',
  'research',
  'crafting',
]);

class AnalyticsService {
  private config: AnalyticsServiceConfig;
  private queue: AnalyticsEvent[] = [];
  private offlineQueue: AnalyticsEvent[] = [];
  private playerId: string;
  private sessionId: string;
  private characterId: string = 'unknown';
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private isOnline: boolean = true;
  private isFlushing: boolean = false;
  private appVersion: string = '';
  private platform: string = '';
  private gameLanguage: string = 'en';
  private ga4Enabled: boolean = false;
  private firestoreEnabled: boolean = false;

  constructor(config: AnalyticsServiceConfig) {
    this.config = config;
    this.playerId = this.getOrCreatePlayerId();
    this.sessionId = this.generateUUID();
    this.platform = this.detectPlatform();
    this.loadOfflineQueue();
    this.startFlushTimer();
    this.setupOnlineListener();

    // Initialize firestoreEnabled based on config
    this.firestoreEnabled = config.enabled && this.isFirestoreConfigured();
    console.log('Analytics: Firestore enabled:', this.firestoreEnabled);
  }

  private generateUUID(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  private getOrCreatePlayerId(): string {
    try {
      let playerId = localStorage.getItem(PLAYER_ID_KEY);
      if (!playerId) {
        playerId = this.generateUUID();
        localStorage.setItem(PLAYER_ID_KEY, playerId);
      }
      return playerId;
    } catch {
      return this.generateUUID();
    }
  }

  private detectPlatform(): string {
    if (typeof process !== 'undefined' && process.platform) {
      return process.platform;
    }
    if (typeof navigator !== 'undefined') {
      const ua = navigator.userAgent.toLowerCase();
      if (ua.includes('win')) return 'win32';
      if (ua.includes('mac')) return 'darwin';
      if (ua.includes('linux')) return 'linux';
    }
    return 'unknown';
  }

  private loadOfflineQueue(): void {
    try {
      const stored = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          this.offlineQueue = parsed;
        }
      }
    } catch {
      this.offlineQueue = [];
    }
  }

  private saveOfflineQueue(): void {
    try {
      const trimmed = this.offlineQueue.slice(-MAX_OFFLINE_EVENTS);
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(trimmed));
    } catch {
      console.warn('Analytics: Failed to save offline queue');
    }
  }

  private clearOfflineQueue(): void {
    try {
      localStorage.removeItem(OFFLINE_QUEUE_KEY);
      this.offlineQueue = [];
    } catch {
      // Ignore
    }
  }

  private setupOnlineListener(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleOnline());
      window.addEventListener('offline', () => this.handleOffline());
    }
  }

  private handleOnline(): void {
    this.isOnline = true;
    this.flushOfflineQueue();
  }

  private handleOffline(): void {
    this.isOnline = false;
  }

  private startFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.config.flushIntervalMs);
  }

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async sendBatch(events: AnalyticsEvent[], retryCount = 0): Promise<BatchResponse> {
    try {
      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.config.apiKey,
        },
        body: JSON.stringify({ events }),
      });

      if (!response.ok) {
        if (response.status === 429 || response.status >= 500) {
          if (retryCount < this.config.maxRetries) {
            const backoffMs = Math.pow(2, retryCount) * 1000;
            await this.delay(backoffMs);
            return this.sendBatch(events, retryCount + 1);
          }
        }
        return { success: false, error: `HTTP ${response.status}` };
      }

      const result: BatchResponse = await response.json();
      return result;
    } catch (error) {
      if (retryCount < this.config.maxRetries) {
        const backoffMs = Math.pow(2, retryCount) * 1000;
        await this.delay(backoffMs);
        return this.sendBatch(events, retryCount + 1);
      }
      return { success: false, error: String(error) };
    }
  }

  private async flush(): Promise<void> {
    if (this.isFlushing || this.queue.length === 0) {
      return;
    }

    this.isFlushing = true;
    const batch = [...this.queue];
    this.queue = [];

    if (!this.isOnline || !this.firestoreEnabled) {
      console.log(`Analytics: Offline or disabled, saving ${batch.length} events to offline queue`);
      this.offlineQueue.push(...batch);
      this.saveOfflineQueue();
      this.isFlushing = false;
      return;
    }

    console.log(`Analytics: Sending ${batch.length} events to Firestore...`);
    const result = await this.sendBatch(batch);

    if (!result.success) {
      console.error('Analytics: Failed to send batch:', result.error);
      this.offlineQueue.push(...batch);
      this.saveOfflineQueue();
    } else {
      console.log('Analytics: Batch sent successfully');
    }

    this.isFlushing = false;
  }

  private async flushOfflineQueue(): Promise<void> {
    if (this.offlineQueue.length === 0 || !this.isOnline || !this.firestoreEnabled) {
      return;
    }

    const batch = [...this.offlineQueue];
    this.clearOfflineQueue();

    const BATCH_MAX = 100;
    const failed: AnalyticsEvent[] = [];

    for (let i = 0; i < batch.length; i += BATCH_MAX) {
      const chunk = batch.slice(i, i + BATCH_MAX);
      const result = await this.sendBatch(chunk);
      if (!result.success) {
        failed.push(...chunk);
      }
    }

    if (failed.length > 0) {
      this.offlineQueue = failed;
      this.saveOfflineQueue();
    }
  }

  // Determine where to send the event based on its type
  private getEventDestination(eventName: string): { ga4: boolean; firestore: boolean } {
    const baseName = eventName.split(':')[0];

    // Check if it's a Firestore-only event (complex data)
    if (FIRESTORE_ONLY_EVENTS.has(baseName)) {
      return { ga4: false, firestore: true };
    }

    // Check if it should go to both
    if (DUAL_TRACK_EVENTS.has(baseName)) {
      return { ga4: true, firestore: true };
    }

    // Check if it's a GA4-only event (simple metrics)
    if (GA4_EVENTS.has(baseName)) {
      return { ga4: true, firestore: false };
    }

    // Default: send to Firestore for detailed storage
    return { ga4: false, firestore: true };
  }

  // Public API

  async initializeGA4(): Promise<void> {
    const ga4 = initializeGA4Service();
    ga4.setPlayerId(this.playerId);
    ga4.setUserProperties({
      platform: this.platform,
      app_version: this.appVersion,
    });
    ga4.setEnabled(this.config.enabled);
    this.ga4Enabled = true;
    console.log('Analytics: GA4 enabled:', this.config.enabled);
  }

  setAppVersion(version: string): void {
    this.appVersion = version.length > 50 ? version.substring(0, 50) : version;
    const ga4 = getGA4Service();
    if (ga4) {
      ga4.setUserProperties({ app_version: this.appVersion });
    }
  }

  setCharacter(characterId: string): void {
    this.characterId = characterId;
  }

  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
    this.firestoreEnabled = enabled && this.isFirestoreConfigured();
    const ga4 = getGA4Service();
    if (ga4) {
      ga4.setEnabled(enabled);
    }
  }

  private isFirestoreConfigured(): boolean {
    return (
      !!this.config.endpoint &&
      !this.config.endpoint.includes('YOUR_') &&
      !!this.config.apiKey &&
      !this.config.apiKey.includes('YOUR_')
    );
  }

  getPlayerId(): string {
    return this.playerId;
  }

  getSessionId(): string {
    return this.sessionId;
  }

  setGameLanguage(language: string): void {
    this.gameLanguage = language;
    const ga4 = getGA4Service();
    if (ga4) {
      ga4.setGameLanguage(language);
    }
  }

  // Extract the country/region subtag from a BCP-47 locale string.
  // "en-US" → "US", "pt-BR" → "BR", "zh-CN" → "CN", "de" → "unknown"
  private getLocaleCountry(): string {
    try {
      const lang = typeof navigator !== 'undefined' && navigator.language ? navigator.language : '';
      const parts = lang.split('-');
      if (parts.length >= 2) {
        return parts[parts.length - 1].toUpperCase();
      }
    } catch {
      // ignore
    }
    return 'unknown';
  }

  // Returns broad timezone region, e.g. "America", "Europe", "Asia"
  private getTimezoneRegion(): string {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const slash = tz.indexOf('/');
      return slash >= 0 ? tz.substring(0, slash) : tz;
    } catch {
      return 'unknown';
    }
  }

  /**
   * Send a player_profile event with language and locale-country data.
   * De-duplicated to at most once per calendar day per game language, so
   * a single active player cannot skew country/language totals.
   */
  async sendPlayerProfile(): Promise<void> {
    if (!this.config.enabled) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      const lastDate = localStorage.getItem(PROFILE_SENT_DATE_KEY);
      const lastLang = localStorage.getItem(PROFILE_SENT_LANG_KEY);

      // Already sent today for this language — skip
      if (lastDate === today && lastLang === this.gameLanguage) {
        return;
      }

      const systemLanguage =
        typeof navigator !== 'undefined' ? navigator.language || 'unknown' : 'unknown';
      const localeCountry = this.getLocaleCountry();
      const timezoneRegion = this.getTimezoneRegion();

      await this.track('player_profile', {
        props: {
          game_language: this.gameLanguage,
          system_language: systemLanguage,
          locale_country: localeCountry,
          timezone_region: timezoneRegion,
        },
      });

      localStorage.setItem(PROFILE_SENT_DATE_KEY, today);
      localStorage.setItem(PROFILE_SENT_LANG_KEY, this.gameLanguage);
    } catch {
      // Profile tracking must never break the app
    }
  }

  async track(
    eventName: string,
    options?: {
      realm?: string;
      realmProgress?: string;
      age?: number;
      playtimeMins?: number;
      props?: Record<string, string | number | boolean | Record<string, string | number | boolean>>;
    },
  ): Promise<void> {
    if (!this.config.enabled) {
      console.log('Analytics: Skipping (disabled)', eventName);
      return;
    }

    const destination = this.getEventDestination(eventName);
    console.log(
      `Analytics: Tracking "${eventName}" -> GA4:${destination.ga4}, Firestore:${destination.firestore}`,
    );

    // Send to GA4 if applicable (immediate, no batching)
    if (destination.ga4 && this.ga4Enabled) {
      const ga4 = getGA4Service();
      if (ga4) {
        // Filter props to only include primitive values (GA4 doesn't support nested objects)
        const ga4Options = options
          ? {
              ...options,
              props: options.props
                ? (Object.fromEntries(
                    Object.entries(options.props).filter(([, v]) => typeof v !== 'object'),
                  ) as Record<string, string | number | boolean>)
                : undefined,
            }
          : undefined;
        ga4.track(eventName, ga4Options);
      }
    }

    // Send to Firestore if applicable (batched)
    if (destination.firestore && this.firestoreEnabled) {
      const event: AnalyticsEvent = {
        playerId: this.playerId,
        characterId: this.characterId,
        sessionId: this.sessionId,
        timestamp: Date.now(),
        eventName,
        realm: options?.realm,
        realmProgress: options?.realmProgress,
        age: options?.age,
        playtimeMins: options?.playtimeMins,
        appVersion: this.appVersion,
        platform: this.platform,
        props: options?.props,
      };

      this.queue.push(event);
      console.log(
        `Analytics: Queued for Firestore (${this.queue.length}/${this.config.batchSize})`,
      );

      if (this.queue.length >= this.config.batchSize) {
        console.log('Analytics: Batch size reached, flushing...');
        await this.flush();
      }
    } else if (destination.firestore && !this.firestoreEnabled) {
      console.log('Analytics: Firestore disabled, skipping queue');
    }
  }

  async shutdown(): Promise<void> {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    await this.flush();
  }

  /**
   * Upload a crash report with compressed state and action log
   * @param errorMessage The error message
   * @param errorStack The error stack trace
   * @param screen The current screen when crash occurred
   * @param reduxState The full redux state JSON string
   * @param actionLog The action log as a string
   */
  async uploadCrashReport(
    errorMessage: string,
    errorStack: string,
    screen: string,
    reduxState: string,
    actionLog: string,
    consoleLog?: string,
  ): Promise<CrashReportResponse> {
    if (!this.config.enabled || !this.isOnline) {
      console.log('Analytics: Crash report skipped (disabled or offline)');
      return { success: false, error: 'Analytics disabled or offline' };
    }

    try {
      // Compress the state and action log using gzip
      const stateBytes = new TextEncoder().encode(reduxState);
      const actionLogBytes = new TextEncoder().encode(actionLog);

      const compressedState = gzip(stateBytes, { level: 9 });
      const compressedActionLog = gzip(actionLogBytes, { level: 9 });

      // Convert to base64 for JSON transport
      const stateBase64 = btoa(String.fromCharCode(...compressedState));
      const actionLogBase64 = btoa(String.fromCharCode(...compressedActionLog));

      let consoleLogBase64: string | undefined;
      if (consoleLog) {
        const consoleLogBytes = new TextEncoder().encode(consoleLog);
        const compressedConsoleLog = gzip(consoleLogBytes, { level: 9 });
        consoleLogBase64 = btoa(String.fromCharCode(...compressedConsoleLog));
      }

      console.log(
        `Analytics: Crash report compression - State: ${reduxState.length} -> ${stateBase64.length}, ActionLog: ${actionLog.length} -> ${actionLogBase64.length}`,
      );

      const crashData: CrashReportData = {
        playerId: this.playerId,
        characterId: this.characterId,
        sessionId: this.sessionId,
        timestamp: Date.now(),
        appVersion: this.appVersion,
        platform: this.platform,
        errorMessage: errorMessage.substring(0, 500),
        errorStack: errorStack.substring(0, 2000),
        screen,
        compressedState: stateBase64,
        compressedActionLog: actionLogBase64,
        compressedConsoleLog: consoleLogBase64,
      };

      const response = await fetch(crashReportEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.config.apiKey,
        },
        body: JSON.stringify(crashData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Analytics: Crash report upload failed:', response.status, errorText);
        return { success: false, error: `HTTP ${response.status}: ${errorText}` };
      }

      const result: CrashReportResponse = await response.json();
      console.log('Analytics: Crash report uploaded successfully:', result.crashId);
      return result;
    } catch (error) {
      console.error('Analytics: Crash report upload error:', error);
      return { success: false, error: String(error) };
    }
  }

  /** The character and session a report should be filed against, captured when
   *  the player writes it. A report that only reaches the server on a later
   *  launch must still say which session it came from. */
  getReportContext(): { characterId: string; sessionId: string } {
    return { characterId: this.characterId, sessionId: this.sessionId };
  }

  /**
   * Uploads a player-authored bug report (the zipped save + screenshot, plus
   * the description) so a server-side job can file a GitHub tracking issue on
   * the project's private repo. The repo is private, so the player can't
   * open an issue themselves; this endpoint lets them hand the report off.
   *
   * Unlike crash reports this does NOT gate on analytics consent: the player
   * explicitly opened the reporter, typed a description and chose what to
   * attach, so the upload is the action they asked for. It still respects the
   * offline check so a queued report doesn't silently vanish.
   *
   * Requests upload by the queued id. Main reads the captured metadata and
   * archive, so retries retain the original session without loading it here.
   */
  async uploadBugReport(report: PendingBugReport): Promise<BugReportResponse> {
    if (!this.isOnline) {
      console.log('Analytics: Bug report skipped (offline)');
      return { success: false, error: 'You appear to be offline' };
    }

    try {
      let discordAccessToken: string | undefined;
      if (report.postToDiscord !== false) {
        try {
          await window.discordAPI?.checkAuth();
          const token = await window.discordAPI?.getAccessToken();
          discordAccessToken = token?.token ?? undefined;
        } catch (error) {
          console.warn('Analytics: Could not refresh Discord identity for bug report:', error);
        }
      }

      const api = window.bugReportAPI;
      if (!api) return { success: false, error: 'Bug report uploader unavailable' };

      // Only identifiers cross IPC. Reading, serializing and posting a large
      // archive here blocks animation frames even when fetch is awaited.
      const result = await api.uploadPendingReport({
        id: report.id,
        playerId: this.playerId,
        appVersion: report.appVersion ?? this.appVersion,
        platform: report.platform ?? this.platform,
        ...(discordAccessToken ? { discordAccessToken } : {}),
      });

      if (result.success) {
        console.log('Analytics: Bug report uploaded successfully:', result.bugReportId);
      }
      return result;
    } catch (error) {
      console.error('Analytics: Bug report upload error:', error);
      return { success: false, error: String(error) };
    }
  }
}

// Singleton instance
let analyticsServiceInstance: AnalyticsService | null = null;

export function initializeAnalyticsService(config: AnalyticsServiceConfig): AnalyticsService {
  if (analyticsServiceInstance) {
    return analyticsServiceInstance;
  }
  analyticsServiceInstance = new AnalyticsService(config);
  return analyticsServiceInstance;
}

export function getAnalyticsService(): AnalyticsService | null {
  return analyticsServiceInstance;
}

export { AnalyticsService };
