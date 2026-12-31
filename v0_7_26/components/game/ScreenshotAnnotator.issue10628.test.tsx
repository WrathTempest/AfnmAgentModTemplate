// @vitest-environment jsdom
/** Regression for issue #10628: Ctrl+Z stopped undoing strokes in the screenshot annotator. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { ScreenshotAnnotator } from './ScreenshotAnnotator';

class StubImage {
  onload: (() => void) | null = null;
  naturalWidth = 320;
  naturalHeight = 240;
  set src(_: string) {
    Promise.resolve().then(() => this.onload?.());
  }
}

beforeEach(() => {
  vi.stubGlobal('PointerEvent', MouseEvent);
  // jsdom is missing ResizeObserver (ButtonShineGlow) and the Pointer Capture APIs; stub both.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('Image', StubImage);
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn(() => 'blob:screenshot-annotator'),
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: vi.fn(),
  });
  HTMLCanvasElement.prototype.setPointerCapture = vi.fn();
  HTMLCanvasElement.prototype.releasePointerCapture = vi.fn();
  HTMLCanvasElement.prototype.hasPointerCapture = vi.fn(() => false);

  // jsdom's getBoundingClientRect is {0,0,0,0}; reflect the backing-store size back.
  HTMLCanvasElement.prototype.getBoundingClientRect = function () {
    return {
      x: 0,
      y: 0,
      width: this.width,
      height: this.height,
      top: 0,
      left: 0,
      right: this.width,
      bottom: this.height,
      toJSON: () => ({}),
    };
  };

  const ctxStub: Record<string, unknown> = {};
  for (const m of [
    'clearRect',
    'drawImage',
    'beginPath',
    'moveTo',
    'lineTo',
    'stroke',
    'strokeRect',
  ]) {
    ctxStub[m] = vi.fn();
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctxStub as unknown as CanvasRenderingContext2D,
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const flushImageLoad = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
};

const waitForGameButtonCooldown = async () => {
  await new Promise((resolve) => setTimeout(resolve, 310));
};

const findButton = (container: HTMLElement, text: string): HTMLButtonElement => {
  const btn = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === text);
  if (!btn) {
    throw new Error(`button with text "${text}" did not render`);
  }
  return btn as HTMLButtonElement;
};

/** The main drawing canvas is the only one sized to the stub image's natural dimensions. */
const findDrawingCanvas = (container: HTMLElement): HTMLCanvasElement => {
  const canvas = Array.from(container.querySelectorAll('canvas')).find(
    (c) => c.width === 320 && c.height === 240,
  );
  if (!canvas) {
    throw new Error('main annotator canvas did not render');
  }
  return canvas as HTMLCanvasElement;
};

const drawStroke = (canvas: HTMLCanvasElement) => {
  fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 40, clientY: 40 });
  fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 40, clientY: 40 });
};

describe('ScreenshotAnnotator undo via Ctrl+Z (issue #10628)', () => {
  it('zooms at the wheel position and resets the view', async () => {
    const { container } = render(<ScreenshotAnnotator image={new Uint8Array([0xff, 0xd8])} />);
    await flushImageLoad();
    const canvas = findDrawingCanvas(container);
    const viewport = canvas.parentElement?.parentElement;
    if (!viewport) throw new Error('screenshot viewport did not render');

    fireEvent.wheel(canvas, { deltaY: -100, clientX: 40, clientY: 20 });
    const reset = container.querySelector<HTMLButtonElement>('button[aria-label="Reset zoom"]');
    if (!reset) throw new Error('reset control did not render');
    expect(reset.title).toBe('125%');
    expect(viewport.scrollLeft).toBe(10);
    expect(viewport.scrollTop).toBe(5);

    fireEvent.wheel(canvas, { deltaY: 100, clientX: 40, clientY: 20 });
    expect(reset.title).toBe('100%');
    expect(viewport.scrollLeft).toBe(0);
    expect(viewport.scrollTop).toBe(0);
  });

  it.each([1, 2])('pans with mouse button %s without drawing', async (button) => {
    const { container } = render(<ScreenshotAnnotator image={new Uint8Array([0xff, 0xd8])} />);
    await flushImageLoad();
    const canvas = findDrawingCanvas(container);
    const viewport = canvas.parentElement?.parentElement;
    if (!viewport) throw new Error('screenshot viewport did not render');
    fireEvent.wheel(canvas, { deltaY: -100, clientX: 0, clientY: 0 });

    fireEvent.pointerDown(canvas, { button, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(canvas, { clientX: 60, clientY: 70 });
    fireEvent.pointerUp(canvas, { button });

    expect(viewport.scrollLeft).toBe(40);
    expect(viewport.scrollTop).toBe(30);
    expect(findButton(container, 'Undo').disabled).toBe(true);
    fireEvent.pointerMove(canvas, { clientX: 0, clientY: 0 });
    expect(viewport.scrollLeft).toBe(40);
  });

  it('zooms the screenshot and can restore the fitted view', async () => {
    const { container } = render(<ScreenshotAnnotator image={new Uint8Array([0xff, 0xd8])} />);
    await flushImageLoad();

    const zoomInButton = container.querySelector<HTMLButtonElement>('button[aria-label="Zoom in"]');
    const zoomOutButton = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Zoom out"]',
    );
    const resetZoomButton = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Reset zoom"]',
    );

    if (!zoomInButton || !zoomOutButton || !resetZoomButton) {
      throw new Error('zoom controls did not render');
    }
    expect(zoomOutButton?.disabled).toBe(true);
    expect(resetZoomButton?.title).toBe('100%');

    fireEvent.click(zoomInButton);
    expect(zoomOutButton?.disabled).toBe(false);
    expect(resetZoomButton?.title).toBe('125%');

    await waitForGameButtonCooldown();
    fireEvent.click(resetZoomButton);
    expect(zoomOutButton?.disabled).toBe(true);
    expect(resetZoomButton?.title).toBe('100%');
  });

  it('stops zooming at the supported maximum', async () => {
    const { container } = render(<ScreenshotAnnotator image={new Uint8Array([0xff, 0xd8])} />);
    await flushImageLoad();

    const zoomInButton = container.querySelector<HTMLButtonElement>('button[aria-label="Zoom in"]');
    const resetZoomButton = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Reset zoom"]',
    );
    if (!zoomInButton || !resetZoomButton) throw new Error('zoom controls did not render');

    await waitForGameButtonCooldown();
    for (let i = 0; i < 12; i++) {
      fireEvent.click(zoomInButton);
      if (i < 11) await waitForGameButtonCooldown();
    }

    expect(zoomInButton.disabled).toBe(true);
    expect(resetZoomButton.title).toBe('400%');
  });

  it('removes the most recent stroke when Ctrl+Z is pressed', async () => {
    const { container } = render(<ScreenshotAnnotator image={new Uint8Array([0xff, 0xd8])} />);
    await flushImageLoad();

    drawStroke(findDrawingCanvas(container));

    const undoButton = findButton(container, 'Undo');
    expect(undoButton.disabled).toBe(false);

    fireEvent.keyDown(window, { key: 'z', code: 'KeyZ', ctrlKey: true });

    expect(undoButton.disabled).toBe(true);
  });

  it('keeps earlier strokes when Ctrl+Z is pressed after multiple draws', async () => {
    const { container } = render(<ScreenshotAnnotator image={new Uint8Array([0xff, 0xd8])} />);
    await flushImageLoad();

    const canvas = findDrawingCanvas(container);
    drawStroke(canvas);
    drawStroke(canvas);
    drawStroke(canvas);

    const undoButton = findButton(container, 'Undo');
    expect(undoButton.disabled).toBe(false);

    fireEvent.keyDown(window, { key: 'z', code: 'KeyZ', ctrlKey: true });
    expect(undoButton.disabled).toBe(false);

    fireEvent.keyDown(window, { key: 'z', code: 'KeyZ', ctrlKey: true });
    expect(undoButton.disabled).toBe(false);

    fireEvent.keyDown(window, { key: 'z', code: 'KeyZ', ctrlKey: true });
    expect(undoButton.disabled).toBe(true);
  });

  it('does nothing on Ctrl+Z when there are no strokes to undo', async () => {
    const { container } = render(<ScreenshotAnnotator image={new Uint8Array([0xff, 0xd8])} />);
    await flushImageLoad();

    const undoButton = findButton(container, 'Undo');
    expect(undoButton.disabled).toBe(true);

    fireEvent.keyDown(window, { key: 'z', code: 'KeyZ', ctrlKey: true });
    expect(undoButton.disabled).toBe(true);
  });
});
