export interface VideoDiagnosticEvent {
  timestamp: number;
  event: string;
  currentTime: number;
  readyState: number;
  networkState: number;
  paused: boolean;
  ended: boolean;
  width: number;
  height: number;
  errorCode: number | null;
  totalFrames: number | null;
  droppedFrames: number | null;
  rejectionName?: string;
}

export interface VideoCodecCapability {
  codec: 'h264' | 'vp9';
  configuration: MediaDecodingConfiguration;
  supported: boolean;
  smooth: boolean;
  powerEfficient: boolean;
  detection: 'mediaCapabilities' | 'canPlayType';
  fallbackReason?: 'unavailable' | 'rejected' | 'timeout';
  rejectionName?: string;
  videoSupport?: CanPlayTypeResult;
  audioSupport?: CanPlayTypeResult;
}

export interface VideoCodecSelection {
  capabilities: VideoCodecCapability[];
  candidateOrder: VideoCodecCapability['codec'][];
  policy: 'supported-first-smooth-and-power-efficient-preferred-vp9-tiebreak';
}

export interface VideoDiagnostics {
  source: 'opening-cinematic';
  events: VideoDiagnosticEvent[];
  current: VideoDiagnosticEvent | null;
  codecSelection: VideoCodecSelection | null;
}
