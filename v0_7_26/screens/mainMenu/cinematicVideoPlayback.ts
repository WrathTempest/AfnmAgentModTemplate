import h264Trailer from '../../assets/video/CinematicTrailer-h264.mp4';
import vp9Trailer from '../../assets/video/CinematicTrailer-small.webm';
import { recordVideoCodecSelection, recordVideoDiagnostic } from '../../util/videoDiagnostics';
import type { VideoCodecCapability } from '../../types/videoDiagnostics';

const CAPABILITY_TIMEOUT_MS = 1500;
const STARTUP_TIMEOUT_MS = 15000;

interface CinematicSource {
  name: 'h264' | 'vp9';
  url: string;
  configuration: MediaDecodingConfiguration;
}

// Codec strings and average bitrates describe the bundled 1080p/24 fps files.
const sources: CinematicSource[] = [
  {
    name: 'h264',
    url: h264Trailer,
    configuration: {
      type: 'file',
      video: {
        contentType: 'video/mp4; codecs="avc1.640028"',
        width: 1920,
        height: 1080,
        bitrate: 7591000,
        framerate: 24,
      },
      audio: {
        contentType: 'audio/mp4; codecs="mp4a.40.2"',
        channels: '2',
        bitrate: 194000,
        samplerate: 48000,
      },
    },
  },
  {
    name: 'vp9',
    url: vp9Trailer,
    configuration: {
      type: 'file',
      video: {
        contentType: 'video/webm; codecs="vp09.00.40.08"',
        width: 1920,
        height: 1080,
        bitrate: 3086000,
        framerate: 24,
      },
      audio: {
        contentType: 'audio/webm; codecs="vorbis"',
        channels: '2',
        bitrate: 128000,
        samplerate: 48000,
      },
    },
  },
];

async function sourceCapabilities(
  video: HTMLVideoElement,
  source: CinematicSource,
): Promise<VideoCodecCapability> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fallbackReason: VideoCodecCapability['fallbackReason'] = 'unavailable';
  let rejectionName: string | undefined;
  const details = { codec: source.name, configuration: source.configuration };
  try {
    if (navigator.mediaCapabilities?.decodingInfo) {
      fallbackReason = 'rejected';
      const result = await Promise.race([
        navigator.mediaCapabilities.decodingInfo(source.configuration),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            fallbackReason = 'timeout';
            reject(new Error('Codec capability check timed out'));
          }, CAPABILITY_TIMEOUT_MS);
        }),
      ]);
      return {
        ...details,
        detection: 'mediaCapabilities',
        supported: result.supported,
        smooth: result.smooth,
        powerEfficient: result.powerEfficient,
      };
    }
  } catch (error: unknown) {
    if (error instanceof Error) rejectionName = error.name.slice(0, 80);
    // Older runtimes and failed capability queries still get basic codec detection.
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
  const { video: videoConfig, audio } = source.configuration;
  const videoSupport = videoConfig ? video.canPlayType(videoConfig.contentType) : '';
  const audioSupport = audio ? video.canPlayType(audio.contentType) : '';
  return {
    ...details,
    detection: 'canPlayType',
    fallbackReason,
    rejectionName,
    videoSupport,
    audioSupport,
    supported: Boolean(videoSupport && audioSupport),
    smooth: false,
    powerEfficient: false,
  };
}

async function selectSources(video: HTMLVideoElement): Promise<CinematicSource[]> {
  const candidates = await Promise.all(
    sources.map(async (source) => ({
      source,
      capability: await sourceCapabilities(video, source),
    })),
  );
  // Keep software playback available. Efficiency is an estimate, not a hardware guarantee.
  const selected = candidates
    .filter(({ capability }) => capability.supported)
    .sort(
      (a, b) =>
        Number(b.capability.smooth && b.capability.powerEfficient) -
          Number(a.capability.smooth && a.capability.powerEfficient) ||
        Number(b.source.name === 'vp9') - Number(a.source.name === 'vp9'),
    )
    .map(({ source }) => source);
  recordVideoCodecSelection(video, {
    capabilities: candidates.map(({ capability }) => capability),
    candidateOrder: selected.map(({ name }) => name),
    policy: 'supported-first-smooth-and-power-efficient-preferred-vp9-tiebreak',
  });
  return selected;
}

export interface CinematicPlayback {
  play: () => void;
  stop: () => void;
  dispose: () => void;
}

/** Select and preload once, retry startup failures once per supported source. */
export function createCinematicPlayback(
  video: HTMLVideoElement,
  onFailure: () => void,
): CinematicPlayback {
  let candidates: CinematicSource[] | null = null;
  let index = -1;
  let generation = 0;
  let requested = false;
  let started = false;
  let stopped = false;
  let disposed = false;
  let startupTimer: ReturnType<typeof setTimeout> | undefined;

  const clearStartupTimer = () => {
    if (startupTimer !== undefined) clearTimeout(startupTimer);
    startupTimer = undefined;
  };
  const fail = () => {
    clearStartupTimer();
    if (disposed || stopped) return;
    if (requested) {
      stopped = true;
      recordVideoDiagnostic(video, 'playback-failed');
      onFailure();
    }
  };
  function tryPlay(): void {
    if (!requested || disposed || stopped || !candidates) return;
    if (!candidates[index]) {
      fail();
      return;
    }
    const attempt = generation;
    clearStartupTimer();
    startupTimer = setTimeout(() => {
      if (attempt === generation) {
        recordVideoDiagnostic(video, 'startup-timeout');
        nextSource();
      }
    }, STARTUP_TIMEOUT_MS);
    void video.play().catch((error: unknown) => {
      if (disposed || stopped || attempt !== generation) return;
      recordVideoDiagnostic(video, 'play-rejected', error);
      nextSource();
    });
  }
  function nextSource(): void {
    clearStartupTimer();
    if (disposed || stopped || !candidates) return;
    generation++;
    index++;
    const source = candidates[index];
    if (!source || started) {
      fail();
      return;
    }
    recordVideoDiagnostic(video, `${index === 0 ? 'source' : 'fallback'}-${source.name}`);
    video.src = source.url;
    // Assigning src starts loading without resetting the native subtitle track.
    tryPlay();
  }
  const onPlaying = () => {
    started = true;
    clearStartupTimer();
  };
  const stop = () => {
    stopped = true;
    requested = false;
    generation++;
    clearStartupTimer();
    video.pause();
  };

  video.addEventListener('error', nextSource);
  video.addEventListener('playing', onPlaying);
  void selectSources(video).then((selected) => {
    if (disposed || stopped) return;
    candidates = selected;
    nextSource();
  });

  return {
    play: () => {
      if (requested || stopped || disposed) return;
      requested = true;
      recordVideoDiagnostic(video, 'play-request');
      tryPlay();
    },
    stop,
    dispose: () => {
      disposed = true;
      video.removeEventListener('error', nextSource);
      video.removeEventListener('playing', onPlaying);
      stop();
    },
  };
}
