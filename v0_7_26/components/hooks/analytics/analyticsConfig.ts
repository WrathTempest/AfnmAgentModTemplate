import { AnalyticsServiceConfig } from './types';

// ============================================================================
// FIRESTORE CONFIGURATION (for detailed game analytics)
// ============================================================================

// Firebase Cloud Function URL for event ingestion
const ANALYTICS_ENDPOINT =
  'https://us-central1-ascendfromninemountains.cloudfunctions.net/ingestEvents';

// Firebase Cloud Function URL for crash reports (stores in GCS)
const CRASH_REPORT_ENDPOINT =
  'https://us-central1-ascendfromninemountains.cloudfunctions.net/uploadCrashReport';

// Firebase Cloud Function URL for player-submitted bug reports.
// The zip (screenshot + state + log + description) lands in GCS and a
// daily workflow converts pending reports into GitHub tracking issues.
const BUG_REPORT_ENDPOINT =
  'https://us-central1-ascendfromninemountains.cloudfunctions.net/uploadBugReport';

// Firebase Cloud Function URL for launch tracking (consent-independent ping)
const LAUNCH_TRACKING_ENDPOINT =
  'https://us-central1-ascendfromninemountains.cloudfunctions.net/trackLaunch';

// Firebase Cloud Function URLs for roadmap upvotes. One document per voter holds the set
// of entries they back, and a running aggregate keeps the totals a single cheap read.
const ROADMAP_VOTE_ENDPOINT =
  'https://us-central1-ascendfromninemountains.cloudfunctions.net/roadmapVote';
const ROADMAP_VOTE_TOTALS_ENDPOINT =
  'https://us-central1-ascendfromninemountains.cloudfunctions.net/roadmapVoteTotals';

// API key for Cloud Function authentication (set the same value in Firebase functions config)
const ANALYTICS_API_KEY = 'cltv8xK4mP2nQ7rW9sY3jF6hB1dE5gA0uZ8vC4tN2wL7';

export const DEBUG_ANALYTICS_ENABLED = false;

export const analyticsConfig: AnalyticsServiceConfig = {
  endpoint: ANALYTICS_ENDPOINT,
  apiKey: ANALYTICS_API_KEY,
  batchSize: 10, // Send after 10 events
  flushIntervalMs: 30000, // Or every 30 seconds
  maxRetries: 3,
  enabled: true,
};

export const isFirestoreConfigured = (): boolean => {
  return !analyticsConfig.endpoint.includes('YOUR_') && !analyticsConfig.apiKey.includes('YOUR_');
};

// Backwards compatibility
export const isAnalyticsConfigured = isFirestoreConfigured;

// Crash report endpoint
export const crashReportEndpoint = CRASH_REPORT_ENDPOINT;

// Bug report endpoint
export const bugReportEndpoint = BUG_REPORT_ENDPOINT;

// Launch tracking endpoint (no consent required)
export const launchTrackingEndpoint = LAUNCH_TRACKING_ENDPOINT;

// Roadmap upvote endpoints. Deliberately not gated on analytics consent: the player is
// choosing to send this, exactly as with a bug report.
export const roadmapVoteEndpoint = ROADMAP_VOTE_ENDPOINT;
export const roadmapVoteTotalsEndpoint = ROADMAP_VOTE_TOTALS_ENDPOINT;

// ============================================================================
// GA4 MEASUREMENT PROTOCOL CONFIGURATION
// ============================================================================
// Uses direct HTTP requests instead of Firebase SDK (works reliably in Electron)
// To get your API secret: GA4 Admin → Data Streams → Your Stream → Measurement Protocol → Create

export const ga4Config = {
  measurementId: 'G-S6H1LZ4G5J',
  // API Secret from GA4 Measurement Protocol settings
  // Generate at: Admin → Data Streams → [Your Stream] → Measurement Protocol API secrets → Create
  apiSecret: 'oQcm3J-KR7i1cZhajU5XTQ', // TODO: Replace with your actual API secret
};

export const isGA4Configured = (): boolean => {
  return !ga4Config.measurementId.includes('YOUR_') && !ga4Config.apiSecret.includes('YOUR_');
};

// ============================================================================
// EVENT ROUTING SUMMARY
// ============================================================================
//
// GA4 Only (free, built-in dashboards):
//   - load_game, exit_game (session tracking)
//   - error (crash tracking)
//   - mineDepth (simple milestone)
//
// Both GA4 + Firestore (need both funnel viz AND detailed data):
//   - new_game, skip_tutorial
//   - breakthrough, bottleneck
//   - death
//
// Firestore Only (complex data, per-character normalization):
//   - month:stats (20+ params)
//   - stanceUsage, techniqueUsage, schoolUsage
//   - actionUsage, masteryUsage
//   - equipment:* (per-realm tracking)
//   - crafting:* (detailed outcomes)
//   - pillarGrid (many properties)
//   - auctionComplete, research, etc.
//
