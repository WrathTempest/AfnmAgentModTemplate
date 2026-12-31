// GA4 Measurement Protocol Service
// Uses direct HTTP POST instead of Firebase SDK (works reliably in Electron)
// Docs: https://developers.google.com/analytics/devguides/collection/protocol/ga4

import { ga4Config, isGA4Configured } from './analyticsConfig';

// Events that should be sent to GA4 (free, built-in dashboards)
// These are simple events with few parameters that benefit from GA4's visualizations
export const GA4_EVENTS = new Set([
  // All progression events (sent as progression:event_name:details)
  // GA4 has built-in funnel analysis for these
  'progression',

  // Session tracking - GA4 handles this well
  'load_game',
  'exit_game',

  // Deaths - for retention correlation
  'death',

  // Errors - GA4 + Crashlytics integration
  'error',

  // Screen and engagement tracking
  'screen_view', // When user navigates to a screen
  'screen_time', // Time spent on a screen (sent on exit)
  'engagement', // Periodic engagement summary
]);

// Events that go to BOTH GA4 and Firestore
// These need GA4 for funnel visualization AND Firestore for detailed per-player data
export const DUAL_TRACK_EVENTS = new Set([
  'progression', // All progression events go to both
  'death',
  'player_profile', // Country/language profile - one per player per day
]);

interface GA4Event {
  name: string;
  params?: Record<string, string | number>;
}

interface GA4Payload {
  client_id: string;
  user_id?: string;
  user_agent?: string;
  events: GA4Event[];
  user_properties?: Record<string, { value: string | number }>;
}

const GA4_ENDPOINT = 'https://www.google-analytics.com/mp/collect';
const GA4_DEBUG_ENDPOINT = 'https://www.google-analytics.com/debug/mp/collect';

// Set to true to validate events via GA4 debug endpoint
const DEBUG_MODE = false;

class GA4Service {
  private enabled: boolean = false;
  private clientId: string = '';
  private userId: string = '';
  private sessionId: string = '';
  private sessionStartTime: number = 0;
  private userProperties: Record<string, string> = {};
  private eventQueue: GA4Event[] = [];
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly BATCH_SIZE = 25; // GA4 limit is 25 events per request
  private readonly FLUSH_INTERVAL = 5000; // Flush every 5 seconds

  // Standard GA4 data (normally captured automatically by gtag.js)
  private userAgent: string = '';
  private screenResolution: string = '';
  private language: string = '';
  private platform: string = '';

  async initialize(): Promise<boolean> {
    if (!isGA4Configured()) {
      console.warn('GA4: Not configured. Set apiSecret in analyticsConfig.ts');
      return false;
    }

    // Generate or retrieve client_id (persisted across sessions)
    this.clientId = this.getOrCreateClientId();

    // Generate session_id for this session (GA4 requires this for user tracking)
    // Session ID should be a positive integer, unique per session
    this.sessionId = String(Date.now());
    this.sessionStartTime = Date.now();

    // Capture standard browser/device data (normally auto-captured by gtag.js)
    this.userAgent = navigator.userAgent;
    this.screenResolution = `${window.screen.width}x${window.screen.height}`;
    this.language = navigator.language || 'en-US';
    this.platform = this.detectPlatform();

    console.log('GA4: Initialized with Measurement Protocol');
    console.log('GA4: Client ID:', this.clientId);
    console.log('GA4: Session ID:', this.sessionId);
    console.log(
      'GA4: Screen:',
      this.screenResolution,
      'Lang:',
      this.language,
      'Platform:',
      this.platform,
    );
    return true;
  }

  private detectPlatform(): string {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('win')) return 'Windows';
    if (ua.includes('mac')) return 'macOS';
    if (ua.includes('linux')) return 'Linux';
    return 'Unknown';
  }

  private getOrCreateClientId(): string {
    const STORAGE_KEY = 'ga4_client_id';
    try {
      let clientId = localStorage.getItem(STORAGE_KEY);
      if (!clientId) {
        // Generate a UUID-like client ID
        clientId = this.generateClientId();
        localStorage.setItem(STORAGE_KEY, clientId);
      }
      return clientId;
    } catch {
      return this.generateClientId();
    }
  }

  private generateClientId(): string {
    // GA4 accepts any string as client_id, but timestamp.random is a common format
    const timestamp = Math.floor(Date.now() / 1000);
    const random = Math.floor(Math.random() * 1000000000);
    return `${timestamp}.${random}`;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    console.log('GA4: Enabled:', enabled);
  }

  setPlayerId(playerId: string): void {
    this.userId = playerId;
    console.log('GA4: User ID set:', playerId);
  }

  setUserProperties(properties: Record<string, string>): void {
    this.userProperties = { ...this.userProperties, ...properties };
  }

  setGameLanguage(language: string): void {
    this.userProperties = { ...this.userProperties, game_language: language };
  }

  shouldTrackEvent(eventName: string): boolean {
    const baseName = this.getBaseEventName(eventName);
    return GA4_EVENTS.has(baseName);
  }

  shouldDualTrack(eventName: string): boolean {
    const baseName = this.getBaseEventName(eventName);
    return DUAL_TRACK_EVENTS.has(baseName);
  }

  private getBaseEventName(eventName: string): string {
    // Extract the first part of the event name (before any colons)
    // e.g., "progression:new_game:start" -> "progression"
    // e.g., "load_game" -> "load_game"
    // e.g., "death" -> "death"
    return eventName.split(':')[0];
  }

  track(
    eventName: string,
    params?: {
      realm?: string;
      realmProgress?: string;
      age?: number;
      playtimeMins?: number;
      props?: Record<string, string | number | boolean>;
    },
  ): void {
    if (!this.enabled || !isGA4Configured()) {
      return;
    }

    // Convert event name to GA4 format (snake_case, max 40 chars)
    const ga4EventName = this.formatEventName(eventName);

    // Build parameters (GA4 has limits: 25 params, 40 char keys, 100 char string values)
    // Include all standard GA4 parameters for proper tracking
    const ga4Params: Record<string, string | number> = {
      // REQUIRED: session_id and engagement_time_msec for proper user/session tracking
      session_id: this.sessionId,
      engagement_time_msec: Math.max(1, Date.now() - this.sessionStartTime),

      // Standard GA4 parameters (normally auto-captured by gtag.js)
      screen_resolution: this.screenResolution,
      language: this.language,

      // Page/app context
      page_title: document.title || 'Ascend from Nine Mountains',
      page_location: window.location.href,
    };

    if (params?.realm) {
      ga4Params.realm = params.realm;
    }
    if (params?.realmProgress) {
      ga4Params.realm_progress = params.realmProgress;
    }
    if (params?.age !== undefined) {
      ga4Params.character_age = params.age;
    }
    if (params?.playtimeMins !== undefined) {
      ga4Params.playtime_mins = params.playtimeMins;
    }

    // Add limited props (first 10 only)
    if (params?.props) {
      let propCount = 0;
      for (const [key, value] of Object.entries(params.props)) {
        if (propCount >= 10) break;

        const safeKey = key.substring(0, 40).replace(/[^a-zA-Z0-9_]/g, '_');

        if (typeof value === 'string') {
          ga4Params[safeKey] = value.substring(0, 100);
        } else if (typeof value === 'number') {
          ga4Params[safeKey] = value;
        } else if (typeof value === 'boolean') {
          ga4Params[safeKey] = value ? 1 : 0;
        }

        propCount++;
      }
    }

    const event: GA4Event = {
      name: ga4EventName,
      params: Object.keys(ga4Params).length > 0 ? ga4Params : undefined,
    };

    this.eventQueue.push(event);
    console.log(`GA4: Queued event "${ga4EventName}" (${this.eventQueue.length} in queue)`);

    // Flush if batch size reached
    if (this.eventQueue.length >= this.BATCH_SIZE) {
      this.flush();
    } else {
      // Schedule flush
      this.scheduleFlush();
    }
  }

  private scheduleFlush(): void {
    if (this.flushTimer) return;

    this.flushTimer = setTimeout(() => {
      this.flushTimer = null;
      this.flush();
    }, this.FLUSH_INTERVAL);
  }

  private async flush(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    const events = this.eventQueue.splice(0, this.BATCH_SIZE);

    const payload: GA4Payload = {
      client_id: this.clientId,
      // user_agent is critical for device/browser/OS detection and geo-IP lookup
      user_agent: this.userAgent,
      events,
    };

    if (this.userId) {
      payload.user_id = this.userId;
    }

    // Add user properties if any (platform, app_version, etc.)
    // These appear in the User Properties report in GA4
    const allUserProperties = {
      ...this.userProperties,
      platform: this.platform,
      screen_resolution: this.screenResolution,
    };

    payload.user_properties = {};
    for (const [key, value] of Object.entries(allUserProperties)) {
      payload.user_properties[key] = { value };
    }

    const body = JSON.stringify(payload);

    const url = `${GA4_ENDPOINT}?measurement_id=${ga4Config.measurementId}&api_secret=${ga4Config.apiSecret}`;

    // Debug mode: validate events and log any issues
    if (DEBUG_MODE) {
      const debugUrl = `${GA4_DEBUG_ENDPOINT}?measurement_id=${ga4Config.measurementId}&api_secret=${ga4Config.apiSecret}`;
      try {
        const response = await fetch(debugUrl, {
          method: 'POST',
          body,
        });
        const result = await response.json();
        console.log('GA4 Debug - Payload sent:', payload);
        console.log('GA4 Debug - Response:', result);
        if (result.validationMessages && result.validationMessages.length > 0) {
          console.warn('GA4 Validation Issues:', result.validationMessages);
        } else {
          console.log(`GA4: ${events.length} events validated successfully`);
        }
      } catch {
        // Debug endpoint failed - silently continue to real endpoint
      }
    }

    // Send to GA4 (fail silently - analytics should never break the app)
    // Include headers that help Google with geo-IP lookup and request processing
    try {
      await fetch(url, {
        method: 'POST',
        body,
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': this.userAgent,
        },
      });
      console.log(`GA4: Sent ${events.length} events`);
    } catch {
      // Network error (VPN blocking, offline, etc.) - just drop the events
      // Don't re-queue as this could cause infinite retries
      console.log('GA4: Network unavailable, events dropped');
    }
  }

  private formatEventName(name: string): string {
    // GA4 event names: snake_case, 1-40 chars, alphanumeric + underscore
    return name
      .replace(/:/g, '_')
      .replace(/[^a-zA-Z0-9_]/g, '')
      .substring(0, 40)
      .toLowerCase();
  }

  async shutdown(): Promise<void> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    // Final flush on shutdown
    await this.flush();
  }
}

// Singleton instance
let ga4ServiceInstance: GA4Service | null = null;

export function initializeGA4Service(): GA4Service {
  if (!ga4ServiceInstance) {
    ga4ServiceInstance = new GA4Service();
    ga4ServiceInstance.initialize();
  }
  return ga4ServiceInstance;
}

export function getGA4Service(): GA4Service | null {
  return ga4ServiceInstance;
}

export { GA4Service };
