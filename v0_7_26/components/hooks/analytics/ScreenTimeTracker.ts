// Screen Time Tracker Service
// Tracks active user engagement time on each screen with idle detection

import { ScreenType } from '../../../types/GameScreen';

export interface ScreenTimeData {
  screen: ScreenType;
  enterTime: number;
  activeTime: number; // Time user was actively interacting (ms)
  totalTime: number; // Total time on screen (ms)
  interactionCount: number; // Number of interactions (clicks, key presses)
  scrollCount: number; // Number of scroll events
}

export interface SessionEngagement {
  totalActiveTime: number;
  totalIdleTime: number;
  screenVisits: Map<ScreenType, number>;
  screenActiveTime: Map<ScreenType, number>;
  peakEngagementScreen: ScreenType | null;
}

type ScreenTimeCallback = (data: ScreenTimeData) => void;
type EngagementCallback = (engagement: SessionEngagement) => void;

const IDLE_THRESHOLD_MS = 30000; // 30 seconds without activity = idle
const ENGAGEMENT_REPORT_INTERVAL_MS = 300000; // Report engagement every 5 minutes

class ScreenTimeTracker {
  private currentScreen: ScreenType | null = null;
  private screenEnterTime: number = 0;
  private lastActivityTime: number = 0;
  private activeTimeAccumulated: number = 0;
  private interactionCount: number = 0;
  private scrollCount: number = 0;
  private isIdle: boolean = false;
  private idleCheckTimer: ReturnType<typeof setInterval> | null = null;
  private engagementReportTimer: ReturnType<typeof setInterval> | null = null;

  // Session-level tracking
  private sessionStartTime: number = Date.now();
  private sessionTotalActiveTime: number = 0;
  private sessionTotalIdleTime: number = 0;
  private screenVisitCounts: Map<ScreenType, number> = new Map();
  private screenActiveTimes: Map<ScreenType, number> = new Map();

  // Callbacks
  private onScreenExit: ScreenTimeCallback | null = null;
  private onEngagementReport: EngagementCallback | null = null;

  // Bound event handlers (for proper removal)
  private boundHandleActivity: () => void;
  private boundHandleScroll: () => void;
  private boundHandleVisibilityChange: () => void;

  constructor() {
    this.boundHandleActivity = this.handleActivity.bind(this);
    this.boundHandleScroll = this.handleScroll.bind(this);
    this.boundHandleVisibilityChange = this.handleVisibilityChange.bind(this);
  }

  initialize(onScreenExit: ScreenTimeCallback, onEngagementReport?: EngagementCallback): void {
    this.onScreenExit = onScreenExit;
    this.onEngagementReport = onEngagementReport ?? null;

    // Listen for user activity
    window.addEventListener('mousemove', this.boundHandleActivity, { passive: true });
    window.addEventListener('mousedown', this.boundHandleActivity, { passive: true });
    window.addEventListener('keydown', this.boundHandleActivity, { passive: true });
    window.addEventListener('touchstart', this.boundHandleActivity, { passive: true });
    window.addEventListener('scroll', this.boundHandleScroll, { passive: true });
    document.addEventListener('visibilitychange', this.boundHandleVisibilityChange);

    // Start idle check timer
    this.idleCheckTimer = setInterval(() => this.checkIdle(), 5000);

    // Start engagement report timer
    if (this.onEngagementReport) {
      this.engagementReportTimer = setInterval(
        () => this.reportEngagement(),
        ENGAGEMENT_REPORT_INTERVAL_MS,
      );
    }

    this.lastActivityTime = Date.now();
    console.log('ScreenTimeTracker: Initialized');
  }

  shutdown(): ScreenTimeData | null {
    // Remove event listeners
    window.removeEventListener('mousemove', this.boundHandleActivity);
    window.removeEventListener('mousedown', this.boundHandleActivity);
    window.removeEventListener('keydown', this.boundHandleActivity);
    window.removeEventListener('touchstart', this.boundHandleActivity);
    window.removeEventListener('scroll', this.boundHandleScroll);
    document.removeEventListener('visibilitychange', this.boundHandleVisibilityChange);

    // Clear timers
    if (this.idleCheckTimer) {
      clearInterval(this.idleCheckTimer);
      this.idleCheckTimer = null;
    }
    if (this.engagementReportTimer) {
      clearInterval(this.engagementReportTimer);
      this.engagementReportTimer = null;
    }

    // Return final screen data
    const finalData = this.getCurrentScreenData();
    console.log('ScreenTimeTracker: Shutdown');
    return finalData;
  }

  setScreen(screen: ScreenType): void {
    const now = Date.now();

    // Report previous screen data
    if (this.currentScreen !== null && this.currentScreen !== screen) {
      const data = this.getCurrentScreenData();
      if (data && this.onScreenExit) {
        this.onScreenExit(data);
      }

      // Update session totals
      this.sessionTotalActiveTime += this.activeTimeAccumulated;
      const previousTotal = this.screenActiveTimes.get(this.currentScreen) ?? 0;
      this.screenActiveTimes.set(this.currentScreen, previousTotal + this.activeTimeAccumulated);
    }

    // Track screen visits
    if (screen !== this.currentScreen) {
      const visits = this.screenVisitCounts.get(screen) ?? 0;
      this.screenVisitCounts.set(screen, visits + 1);
    }

    // Reset for new screen
    this.currentScreen = screen;
    this.screenEnterTime = now;
    this.lastActivityTime = now;
    this.activeTimeAccumulated = 0;
    this.interactionCount = 0;
    this.scrollCount = 0;
    this.isIdle = false;

    console.log(`ScreenTimeTracker: Screen changed to "${screen}"`);
  }

  private handleActivity(): void {
    const now = Date.now();
    const timeSinceLastActivity = now - this.lastActivityTime;

    // If returning from idle, don't count idle time as active
    if (!this.isIdle && timeSinceLastActivity < IDLE_THRESHOLD_MS) {
      this.activeTimeAccumulated += timeSinceLastActivity;
    }

    this.lastActivityTime = now;
    this.interactionCount++;

    if (this.isIdle) {
      this.isIdle = false;
      console.log('ScreenTimeTracker: User returned from idle');
    }
  }

  private handleScroll(): void {
    this.scrollCount++;
    this.handleActivity();
  }

  private handleVisibilityChange(): void {
    if (document.hidden) {
      // Tab hidden - treat as going idle
      this.isIdle = true;
      console.log('ScreenTimeTracker: Tab hidden, marking as idle');
    } else {
      // Tab visible again - reset activity time
      this.lastActivityTime = Date.now();
      this.isIdle = false;
      console.log('ScreenTimeTracker: Tab visible, resuming tracking');
    }
  }

  private checkIdle(): void {
    const now = Date.now();
    const timeSinceLastActivity = now - this.lastActivityTime;

    if (!this.isIdle && timeSinceLastActivity >= IDLE_THRESHOLD_MS) {
      this.isIdle = true;
      // Add the time up to when they went idle
      this.activeTimeAccumulated += IDLE_THRESHOLD_MS;
      this.sessionTotalIdleTime += timeSinceLastActivity - IDLE_THRESHOLD_MS;
      console.log('ScreenTimeTracker: User went idle');
    } else if (this.isIdle) {
      // Continue accumulating idle time
      this.sessionTotalIdleTime += 5000; // Check interval
    }
  }

  private getCurrentScreenData(): ScreenTimeData | null {
    if (this.currentScreen === null) {
      return null;
    }

    const now = Date.now();
    const totalTime = now - this.screenEnterTime;

    // Final activity check
    if (!this.isIdle) {
      const timeSinceLastActivity = now - this.lastActivityTime;
      if (timeSinceLastActivity < IDLE_THRESHOLD_MS) {
        this.activeTimeAccumulated += timeSinceLastActivity;
      }
    }

    return {
      screen: this.currentScreen,
      enterTime: this.screenEnterTime,
      activeTime: this.activeTimeAccumulated,
      totalTime,
      interactionCount: this.interactionCount,
      scrollCount: this.scrollCount,
    };
  }

  private reportEngagement(): void {
    if (!this.onEngagementReport) return;

    // Find peak engagement screen
    let peakScreen: ScreenType | null = null;
    let peakTime = 0;
    this.screenActiveTimes.forEach((time, screen) => {
      if (time > peakTime) {
        peakTime = time;
        peakScreen = screen;
      }
    });

    const engagement: SessionEngagement = {
      totalActiveTime: this.sessionTotalActiveTime + this.activeTimeAccumulated,
      totalIdleTime: this.sessionTotalIdleTime,
      screenVisits: new Map(this.screenVisitCounts),
      screenActiveTime: new Map(this.screenActiveTimes),
      peakEngagementScreen: peakScreen,
    };

    this.onEngagementReport(engagement);
  }

  // Public getters for current state
  getCurrentScreen(): ScreenType | null {
    return this.currentScreen;
  }

  isUserIdle(): boolean {
    return this.isIdle;
  }

  getSessionDuration(): number {
    return Date.now() - this.sessionStartTime;
  }

  getSessionEngagement(): SessionEngagement {
    let peakScreen: ScreenType | null = null;
    let peakTime = 0;
    this.screenActiveTimes.forEach((time, screen) => {
      if (time > peakTime) {
        peakTime = time;
        peakScreen = screen;
      }
    });

    return {
      totalActiveTime: this.sessionTotalActiveTime + this.activeTimeAccumulated,
      totalIdleTime: this.sessionTotalIdleTime,
      screenVisits: new Map(this.screenVisitCounts),
      screenActiveTime: new Map(this.screenActiveTimes),
      peakEngagementScreen: peakScreen,
    };
  }
}

// Singleton instance
let trackerInstance: ScreenTimeTracker | null = null;

export function initializeScreenTimeTracker(
  onScreenExit: ScreenTimeCallback,
  onEngagementReport?: EngagementCallback,
): ScreenTimeTracker {
  if (!trackerInstance) {
    trackerInstance = new ScreenTimeTracker();
  }
  trackerInstance.initialize(onScreenExit, onEngagementReport);
  return trackerInstance;
}

export function getScreenTimeTracker(): ScreenTimeTracker | null {
  return trackerInstance;
}

export function shutdownScreenTimeTracker(): ScreenTimeData | null {
  if (trackerInstance) {
    const finalData = trackerInstance.shutdown();
    trackerInstance = null;
    return finalData;
  }
  return null;
}
