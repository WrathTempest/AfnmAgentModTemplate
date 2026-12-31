// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  getVideoDiagnostics,
  observeVideoDiagnostics,
  recordVideoDiagnostic,
} from './videoDiagnostics';

describe('video diagnostics', () => {
  it('captures errors and frame state, retaining history after unmount', () => {
    const video = document.createElement('video');
    const stop = observeVideoDiagnostics(video);
    Object.defineProperty(video, 'error', { value: { code: 3 } });
    video.currentTime = 2;
    video.dispatchEvent(new Event('error'));
    expect(getVideoDiagnostics().current).toMatchObject({ currentTime: 2, errorCode: 3 });
    stop();
    expect(getVideoDiagnostics().current).toBeNull();
    expect(getVideoDiagnostics().events.some((event) => event.event === 'error')).toBe(true);
    const count = getVideoDiagnostics().events.length;
    video.dispatchEvent(new Event('playing'));
    expect(getVideoDiagnostics().events).toHaveLength(count);
  });

  it('bounds history and excludes URLs and error messages', () => {
    const video = document.createElement('video');
    video.src = 'file:///private/path/video.webm';
    const stop = observeVideoDiagnostics(video);
    for (let i = 0; i < 60; i++) video.dispatchEvent(new Event('waiting'));
    recordVideoDiagnostic(
      video,
      'play-rejected',
      new DOMException('private path', 'NotSupportedError'),
    );
    const report = getVideoDiagnostics();
    expect(report.events).toHaveLength(40);
    expect(report.events.at(-1)?.rejectionName).toBe('NotSupportedError');
    expect(JSON.stringify(report)).not.toContain('private');
    stop();
    expect(report.events.at(-1)?.event).toBe('play-rejected');
  });
});
