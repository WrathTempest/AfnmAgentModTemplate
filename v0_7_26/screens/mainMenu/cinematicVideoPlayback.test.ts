// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCinematicPlayback, type CinematicPlayback } from './cinematicVideoPlayback';
import { getVideoDiagnostics, observeVideoDiagnostics } from '../../util/videoDiagnostics';

const capability = (supported: boolean, efficient = false): MediaCapabilitiesDecodingInfo => ({
  supported,
  smooth: efficient,
  powerEfficient: efficient,
  keySystemAccess: null,
});

const decodingInfo =
  vi.fn<(config: MediaDecodingConfiguration) => Promise<MediaCapabilitiesDecodingInfo>>();
const controllers: CinematicPlayback[] = [];
const settle = async () => {
  // Flush selection and rejection handlers without advancing startup deadlines.
  for (let i = 0; i < 12; i++) await Promise.resolve();
};
const setup = () => {
  const video = document.createElement('video');
  const play = vi.spyOn(video, 'play').mockResolvedValue();
  const pause = vi.spyOn(video, 'pause').mockImplementation(() => {});
  const failed = vi.fn();
  const controller = createCinematicPlayback(video, failed);
  controllers.push(controller);
  return { video, play, pause, failed, controller };
};

beforeEach(() => {
  vi.useFakeTimers();
  decodingInfo.mockReset();
  decodingInfo.mockResolvedValue(capability(true, true));
  vi.stubGlobal('navigator', { mediaCapabilities: { decodingInfo } });
  vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockReturnValue('probably');
});

afterEach(() => {
  for (const controller of controllers.splice(0)) controller.dispose();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('cinematic codec selection', () => {
  it('retains capability results and ranking after event history fills or playback unmounts', async () => {
    decodingInfo.mockImplementation(async (config) =>
      capability(true, config.video?.contentType.includes('webm')),
    );
    const { video } = setup();
    const stop = observeVideoDiagnostics(video);
    await settle();
    for (let i = 0; i < 60; i++) video.dispatchEvent(new Event('waiting'));
    stop();
    const report = getVideoDiagnostics();
    expect(report.codecSelection).toMatchObject({
      candidateOrder: ['vp9', 'h264'],
      capabilities: [
        {
          codec: 'h264',
          detection: 'mediaCapabilities',
          supported: true,
          smooth: false,
          powerEfficient: false,
        },
        {
          codec: 'vp9',
          detection: 'mediaCapabilities',
          supported: true,
          smooth: true,
          powerEfficient: true,
        },
      ],
    });
    expect(report.codecSelection?.capabilities[0].configuration.video?.contentType).toContain(
      'avc1',
    );
    report.codecSelection?.candidateOrder.pop();
    expect(getVideoDiagnostics().codecSelection?.candidateOrder).toEqual(['vp9', 'h264']);
    expect(JSON.stringify(report)).not.toContain('CinematicTrailer');
    const otherVideo = document.createElement('video');
    const stopOther = observeVideoDiagnostics(otherVideo);
    expect(getVideoDiagnostics().codecSelection).toBeNull();
    stopOther();
  });

  it.each(['unavailable', 'rejected', 'timeout'])(
    'records %s capability queries and basic codec support',
    async (reason) => {
      if (reason === 'unavailable') vi.stubGlobal('navigator', {});
      if (reason === 'rejected') decodingInfo.mockRejectedValue(new Error('private/path'));
      if (reason === 'timeout') decodingInfo.mockImplementation(() => new Promise(() => {}));
      vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockImplementation((type) =>
        type.includes('webm') ? 'probably' : '',
      );
      const { video } = setup();
      const stop = observeVideoDiagnostics(video);
      await settle();
      if (reason === 'timeout') await vi.advanceTimersByTimeAsync(1500);
      const report = getVideoDiagnostics();
      expect(report.codecSelection).toMatchObject({
        candidateOrder: ['vp9'],
        capabilities: [
          {
            codec: 'h264',
            detection: 'canPlayType',
            fallbackReason: reason,
            supported: false,
            videoSupport: '',
            audioSupport: '',
          },
          {
            codec: 'vp9',
            detection: 'canPlayType',
            fallbackReason: reason,
            supported: true,
            videoSupport: 'probably',
            audioSupport: 'probably',
          },
        ],
      });
      expect(JSON.stringify(report)).not.toContain('private');
      stop();
    },
  );

  it('prefers VP9 when both are efficient and preloads without starting playback', async () => {
    const { video, play } = setup();
    const stop = observeVideoDiagnostics(video);
    await settle();
    expect(video.src).toMatch(/CinematicTrailer-small\.webm$/);
    expect(getVideoDiagnostics().codecSelection).toMatchObject({
      candidateOrder: ['vp9', 'h264'],
      policy: 'supported-first-smooth-and-power-efficient-preferred-vp9-tiebreak',
    });
    stop();
    expect(play).not.toHaveBeenCalled();
    expect(decodingInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'file',
        video: expect.objectContaining({ width: 1920, height: 1080, framerate: 24 }),
        audio: expect.objectContaining({ contentType: 'audio/mp4; codecs="mp4a.40.2"' }),
      }),
    );
  });

  it('chooses efficient H.264 over software VP9 on an older GPU', async () => {
    decodingInfo.mockImplementation(async (config) =>
      capability(true, config.video?.contentType.includes('mp4')),
    );
    const { video } = setup();
    await settle();
    expect(video.src).toMatch(/\.mp4$/);
  });

  it('chooses VP9 when it alone is efficient', async () => {
    decodingInfo.mockImplementation(async (config) =>
      capability(true, config.video?.contentType.includes('webm')),
    );
    const { video } = setup();
    await settle();
    expect(video.src).toMatch(/\.webm$/);
  });

  it('uses VP9 when H.264 or its audio codec is unsupported', async () => {
    decodingInfo.mockImplementation(async (config) =>
      capability(Boolean(config.audio?.contentType.includes('vorbis'))),
    );
    const { video, controller, play } = setup();
    await settle();
    controller.play();
    expect(video.src).toMatch(/\.webm$/);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('prefers supported VP9 when neither codec is efficient', async () => {
    decodingInfo.mockResolvedValue(capability(true));
    const { video } = setup();
    await settle();
    expect(video.src).toMatch(/\.webm$/);
  });

  it('uses basic video and audio detection when the capability API is missing or rejects', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockImplementation((type) =>
      type.includes('webm') ? 'probably' : '',
    );
    decodingInfo.mockRejectedValue(new Error('unavailable'));
    const rejected = setup();
    await settle();
    expect(rejected.video.src).toMatch(/\.webm$/);
    vi.stubGlobal('navigator', {});
    const missing = setup();
    await settle();
    expect(missing.video.src).toMatch(/\.webm$/);
  });

  it('bounds capability queries and honours a play request made before selection completes', async () => {
    decodingInfo.mockImplementation(() => new Promise(() => {}));
    const { video, play, controller } = setup();
    controller.play();
    expect(play).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1500);
    expect(video.src).toMatch(/\.webm$/);
    expect(play).toHaveBeenCalledTimes(1);
  });
});

describe('cinematic playback fallback', () => {
  it('tries the other supported file after a preload error', async () => {
    const { video, play } = setup();
    await settle();
    video.dispatchEvent(new Event('error'));
    expect(video.src).toMatch(/\.mp4$/);
    expect(play).not.toHaveBeenCalled();
  });

  it('retries a rejected play once and continues past the intro if both fail', async () => {
    const { video, play, controller, failed } = setup();
    play.mockRejectedValue(new DOMException('Unsupported', 'NotSupportedError'));
    await settle();
    controller.play();
    await settle();
    expect(video.src).toMatch(/\.mp4$/);
    expect(play).toHaveBeenCalledTimes(2);
    expect(failed).toHaveBeenCalledTimes(1);
    video.dispatchEvent(new Event('error'));
    controller.play();
    expect(failed).toHaveBeenCalledTimes(1);
  });

  it('ignores an old play rejection after the error event has switched sources', async () => {
    const { video, play, controller, failed } = setup();
    let rejectOldPlay: ((error: Error) => void) | undefined;
    play.mockImplementationOnce(
      () =>
        new Promise<void>((_, reject) => {
          rejectOldPlay = reject;
        }),
    );
    await settle();
    controller.play();
    video.dispatchEvent(new Event('error'));
    rejectOldPlay?.(new Error('old source'));
    await settle();
    expect(video.src).toMatch(/\.mp4$/);
    expect(play).toHaveBeenCalledTimes(2);
    expect(failed).not.toHaveBeenCalled();
  });

  it('does not try unsupported alternatives or complete until the player requests the intro', async () => {
    decodingInfo.mockImplementation(async (config) =>
      capability(Boolean(config.video?.contentType.includes('webm'))),
    );
    const { video, failed, controller, play } = setup();
    await settle();
    video.dispatchEvent(new Event('error'));
    expect(failed).not.toHaveBeenCalled();
    controller.play();
    expect(play).not.toHaveBeenCalled();
    expect(failed).toHaveBeenCalledTimes(1);
  });

  it('continues immediately on request when neither format is supported', async () => {
    decodingInfo.mockResolvedValue(capability(false));
    const { video, controller, failed, play } = setup();
    await settle();
    expect(video.getAttribute('src')).toBeNull();
    controller.play();
    expect(failed).toHaveBeenCalledTimes(1);
    expect(play).not.toHaveBeenCalled();
  });

  it('falls back on a startup timeout but leaves buffering alone after playback starts', async () => {
    const { video, controller, play, failed } = setup();
    await settle();
    controller.play();
    await vi.advanceTimersByTimeAsync(15000);
    expect(video.src).toMatch(/\.mp4$/);
    expect(play).toHaveBeenCalledTimes(2);
    video.dispatchEvent(new Event('playing'));
    video.dispatchEvent(new Event('waiting'));
    video.dispatchEvent(new Event('stalled'));
    await vi.advanceTimersByTimeAsync(60000);
    expect(play).toHaveBeenCalledTimes(2);
    expect(failed).not.toHaveBeenCalled();
  });

  it('does not restart from the beginning after a decode error during playback', async () => {
    const { video, controller, failed, play } = setup();
    await settle();
    controller.play();
    video.dispatchEvent(new Event('playing'));
    video.dispatchEvent(new Event('error'));
    expect(play).toHaveBeenCalledTimes(1);
    expect(failed).toHaveBeenCalledTimes(1);
  });

  it('cancels pending selection and startup retries when skipped or unmounted', async () => {
    const skipped = setup();
    skipped.controller.play();
    skipped.controller.stop();
    await settle();
    expect(skipped.video.getAttribute('src')).toBeNull();
    expect(skipped.play).not.toHaveBeenCalled();
    const unmounted = setup();
    await settle();
    unmounted.controller.play();
    unmounted.controller.dispose();
    unmounted.video.dispatchEvent(new Event('error'));
    await vi.advanceTimersByTimeAsync(30000);
    expect(unmounted.play).toHaveBeenCalledTimes(1);
    expect(unmounted.failed).not.toHaveBeenCalled();
  });

  it('records selected and fallback codec names without storing file paths', async () => {
    const video = document.createElement('video');
    vi.spyOn(video, 'pause').mockImplementation(() => {});
    const stopDiagnostics = observeVideoDiagnostics(video);
    const controller = createCinematicPlayback(video, vi.fn());
    controllers.push(controller);
    await settle();
    video.dispatchEvent(new Event('error'));
    const report = getVideoDiagnostics();
    expect(report.events.map((event) => event.event)).toEqual([
      'mounted',
      'source-vp9',
      'error',
      'fallback-h264',
    ]);
    expect(JSON.stringify(report)).not.toContain('CinematicTrailer');
    stopDiagnostics();
  });
});
