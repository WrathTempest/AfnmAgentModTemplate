import type {
  VideoCodecSelection,
  VideoDiagnosticEvent,
  VideoDiagnostics,
} from '../types/videoDiagnostics';

const MAX_EVENTS = 40;
let events: VideoDiagnosticEvent[] = [];
let currentVideo: HTMLVideoElement | null = null;
interface CodecDiagnostics {
  selection: VideoCodecSelection | null;
}
let lastCodecDiagnostics: CodecDiagnostics | null = null;
const codecSelections = new WeakMap<HTMLVideoElement, CodecDiagnostics>();

export function recordVideoCodecSelection(
  video: HTMLVideoElement,
  selection: VideoCodecSelection,
): void {
  // Store this separately so buffering events cannot evict capability results.
  const diagnostics = codecSelections.get(video) ?? { selection: null };
  diagnostics.selection = selection;
  codecSelections.set(video, diagnostics);
}

function snapshot(video: HTMLVideoElement, event: string): VideoDiagnosticEvent {
  const quality = video.getVideoPlaybackQuality?.();
  return {
    timestamp: Date.now(),
    event,
    currentTime: video.currentTime,
    readyState: video.readyState,
    networkState: video.networkState,
    paused: video.paused,
    ended: video.ended,
    width: video.videoWidth,
    height: video.videoHeight,
    errorCode: video.error?.code ?? null,
    totalFrames: quality?.totalVideoFrames ?? null,
    droppedFrames: quality?.droppedVideoFrames ?? null,
  };
}

export function recordVideoDiagnostic(
  video: HTMLVideoElement,
  event: string,
  rejection?: unknown,
): void {
  // Diagnostics must never interrupt playback. Do not record URLs or arbitrary
  // error messages, which can include local filesystem paths.
  try {
    const entry = snapshot(video, event);
    if (rejection instanceof Error || rejection instanceof DOMException) {
      entry.rejectionName = rejection.name.slice(0, 80);
    }
    events.push(entry);
    events = events.slice(-MAX_EVENTS);
  } catch {
    // Playback remains independent of diagnostics support.
  }
}

export function observeVideoDiagnostics(video: HTMLVideoElement): () => void {
  events = [];
  currentVideo = video;
  lastCodecDiagnostics = codecSelections.get(video) ?? { selection: null };
  codecSelections.set(video, lastCodecDiagnostics);
  const eventNames = [
    'loadstart',
    'loadedmetadata',
    'loadeddata',
    'canplay',
    'play',
    'playing',
    'waiting',
    'stalled',
    'suspend',
    'pause',
    'seeking',
    'seeked',
    'ended',
    'error',
    'abort',
    'emptied',
  ];
  const record = (event: Event) => recordVideoDiagnostic(video, event.type);
  for (const name of eventNames) video.addEventListener(name, record);
  recordVideoDiagnostic(video, 'mounted');
  return () => {
    recordVideoDiagnostic(video, 'unmounted');
    for (const name of eventNames) video.removeEventListener(name, record);
    if (currentVideo === video) currentVideo = null;
  };
}

export function getVideoDiagnostics(): VideoDiagnostics {
  let current: VideoDiagnosticEvent | null = null;
  try {
    if (currentVideo) current = snapshot(currentVideo, 'report');
  } catch {
    // Retain the event history even if the current snapshot fails.
  }
  const selection = lastCodecDiagnostics?.selection;
  return {
    source: 'opening-cinematic',
    events: events.map((event) => ({ ...event })),
    current,
    codecSelection: selection ? structuredClone(selection) : null,
  };
}
