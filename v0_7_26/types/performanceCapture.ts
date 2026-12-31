import type { BugReportQueueRequest } from './electron';

export interface PerformanceCaptureStart {
  id: string;
  durationMs: number;
}

export interface PerformanceCaptureMetrics {
  elapsedMs: number;
  frameIntervalsMs: number[];
  longTasks: { startTime: number; duration: number }[];
  context: Record<string, unknown>;
}

export interface PerformanceCaptureAPI {
  start: () => Promise<PerformanceCaptureStart>;
  finish: (
    id: string,
    metrics: PerformanceCaptureMetrics,
    report: BugReportQueueRequest,
  ) => Promise<void>;
}
