// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installNativeCursor } from './installNativeCursor';
import { cursorModeProperty } from './cursorPolicy';
import { createDragDropManager } from 'dnd-core';
import { HTML5Backend } from '../util/HTML5Backend';

const drawImage = vi.fn();
const nativeMode = vi.fn();
const hitTest = vi.fn<(x: number, y: number) => Element | null>();
const captured = new Set<Element>();
let frames: FrameRequestCallback[] = [];
let cleanUp: () => void;

beforeEach(() => {
  const elementDescriptors = Object.getOwnPropertyDescriptors(Element.prototype);
  const canvasDescriptors = Object.getOwnPropertyDescriptors(HTMLCanvasElement.prototype);
  const imageDescriptors = Object.getOwnPropertyDescriptors(HTMLImageElement.prototype);
  const windowListeners = vi.spyOn(window, 'addEventListener');
  const documentListeners = vi.spyOn(document, 'addEventListener');
  const observers: MutationObserver[] = [];
  const OriginalObserver = MutationObserver;
  vi.stubGlobal(
    'MutationObserver',
    class extends OriginalObserver {
      constructor(callback: MutationCallback) {
        super(callback);
        observers.push(this);
      }
    },
  );
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: hitTest });
  Object.defineProperty(Element.prototype, 'hasPointerCapture', {
    configurable: true,
    value() {
      return captured.has(this);
    },
  });
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => ({
      clearRect: vi.fn(),
      drawImage,
      getImageData: () => ({ data: new Uint8ClampedArray(48 * 48 * 4) }),
    }),
  });
  Object.defineProperty(HTMLImageElement.prototype, 'decode', {
    configurable: true,
    value: () => Promise.resolve(),
  });
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback));
  hitTest.mockReset();
  hitTest.mockReturnValue(document.body);
  drawImage.mockClear();
  nativeMode.mockClear();
  frames = [];
  captured.clear();

  cleanUp = () => {
    observers.forEach((observer) => observer.disconnect());
    for (const [type, listener, options] of windowListeners.mock.calls) {
      window.removeEventListener(type, listener, options);
    }
    for (const [type, listener, options] of documentListeners.mock.calls) {
      document.removeEventListener(type, listener, options);
    }
    for (const [prototype, descriptors, names] of [
      [Element.prototype, elementDescriptors, ['hasPointerCapture']],
      [HTMLCanvasElement.prototype, canvasDescriptors, ['getContext']],
      [HTMLImageElement.prototype, imageDescriptors, ['decode']],
    ] satisfies [object, PropertyDescriptorMap, string[]][]) {
      for (const name of names) {
        const descriptor = descriptors[name];
        if (descriptor) Object.defineProperty(prototype, name, descriptor);
        else Reflect.deleteProperty(prototype, name);
      }
    }
    Reflect.deleteProperty(document, 'elementFromPoint');
    document.head.replaceChildren();
    document.body.replaceChildren();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  };
});

afterEach(() => cleanUp());

function frame(): void {
  const callbacks = frames;
  frames = [];
  callbacks.forEach((callback) => callback(0));
}

function target(mode: string): HTMLDivElement {
  const element = document.createElement('div');
  element.style.setProperty(cursorModeProperty, mode);
  document.body.append(element);
  return element;
}

function pointer(element: Element, type: string, clientX = 100): void {
  element.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      clientX,
      clientY: 100,
      pointerId: 1,
      pointerType: 'mouse',
    }),
  );
}

async function install() {
  const position = await installNativeCursor(async () => nativeMode);
  drawImage.mockClear();
  return position;
}

describe('native cursor drag lifecycle', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'DataTransfer',
      class {
        dropEffect = 'none';
        effectAllowed = 'all';
        types: string[] = [];
        setData() {}
        setDragImage() {}
      },
    );
    vi.stubGlobal(
      'DragEvent',
      class extends MouseEvent {
        readonly dataTransfer: DataTransfer | null;
        constructor(type: string, options: DragEventInit) {
          super(type, options);
          this.dataTransfer = options.dataTransfer ?? null;
        }
      },
    );
  });

  it.each([true, false])(
    'preserves plain HTML drop dispatch (cancelled dragover: %s)',
    async (accepted) => {
      await install();
      const source = target('grab');
      source.draggable = true;
      const destination = target('pointer');
      const drop = vi.fn();
      const end = vi.fn();
      destination.addEventListener('dragover', (event) => {
        if (accepted) event.preventDefault();
      });
      destination.addEventListener('drop', drop);
      source.addEventListener('dragend', end);
      hitTest.mockReturnValue(destination);
      pointer(source, 'pointerdown');
      pointer(destination, 'pointermove', 110);
      pointer(destination, 'pointerup', 110);
      pointer(destination, 'pointerup', 110);
      expect(drop).toHaveBeenCalledTimes(1);
      expect(end).toHaveBeenCalledTimes(1);
    },
  );

  it.each([
    'active',
    'ended',
    'removed',
    'removed-and-ended',
    'release-overlay',
    'rejected',
    'ended-in-drop-handler',
  ] as const)('handles a drop when the React DnD drag is %s', async (state) => {
    await install();
    const manager = createDragDropManager(HTML5Backend, window);
    const registry = manager.getRegistry();
    const source = target('grab');
    const destination = target('pointer');
    const drop = vi.fn(() => ({}));
    const domDrop = vi.fn(() => {
      if (state === 'ended-in-drop-handler') manager.getActions().endDrag();
    });
    destination.addEventListener('drop', domDrop);
    const sourceId = registry.addSource('test', {
      beginDrag: () => ({}),
      endDrag: vi.fn(),
      canDrag: () => true,
      isDragging: () => true,
    });
    const targetId = registry.addTarget('test', {
      canDrop: () => state !== 'rejected',
      hover: vi.fn(),
      drop,
    });
    const disconnectSource = manager.getBackend().connectDragSource(sourceId, source);
    const disconnectTarget = manager.getBackend().connectDropTarget(targetId, destination);
    try {
      hitTest.mockReturnValue(destination);
      pointer(source, 'pointerdown');
      pointer(destination, 'pointermove', 110);
      expect(manager.getMonitor().isDragging()).toBe(true);
      if (state === 'ended' || state === 'removed-and-ended') manager.getActions().endDrag();
      if (state === 'removed' || state === 'removed-and-ended') source.remove();
      if (state === 'release-overlay') hitTest.mockReturnValue(document.body);
      pointer(destination, 'pointerup', 110);
      expect(drop).toHaveBeenCalledTimes(
        state === 'ended' ||
          state === 'removed-and-ended' ||
          state === 'rejected' ||
          state === 'ended-in-drop-handler'
          ? 0
          : 1,
      );
      expect(domDrop).toHaveBeenCalledTimes(1);
      expect(manager.getMonitor().isDragging()).toBe(false);
    } finally {
      disconnectSource();
      disconnectTarget();
      manager.getBackend().teardown();
    }
  });
});

describe('native cursor shape detection', () => {
  it('stops native shape updates on backend failure without creating an overlay', async () => {
    await install();
    pointer(target('pointer'), 'pointerover');
    expect(nativeMode).toHaveBeenLastCalledWith('pointer');
    window.dispatchEvent(new Event('afnm-cursor-native-failed'));
    pointer(target('text'), 'pointerover');
    expect(nativeMode).toHaveBeenCalledTimes(1);
    expect(drawImage).not.toHaveBeenCalled();
    expect(document.querySelector('canvas, [popover]')).toBeNull();
  });

  it('leaves system cursors available when native initialization fails or is unsupported', async () => {
    const position = await installNativeCursor(async () => null);
    drawImage.mockClear();
    position(100, 100);
    pointer(target('pointer'), 'pointerover');
    frame();
    expect(drawImage).not.toHaveBeenCalled();
    expect(nativeMode).not.toHaveBeenCalled();
    expect(document.querySelector('canvas, [popover]')).toBeNull();

    await installNativeCursor();
    expect(drawImage).not.toHaveBeenCalled();
    expect(document.querySelector('canvas, [popover]')).toBeNull();
  });

  it('stops shape updates when disabled and refreshes the stationary cursor when enabled', async () => {
    let enabled = true;
    await installNativeCursor(
      async () => nativeMode,
      () => enabled,
    );
    const button = target('pointer');
    pointer(button, 'pointerover');
    expect(nativeMode).toHaveBeenCalledTimes(1);

    enabled = false;
    window.dispatchEvent(new Event('afnm-cursor-setting'));
    pointer(target('text'), 'pointerover');
    frame();
    expect(nativeMode).toHaveBeenCalledTimes(1);

    enabled = true;
    window.dispatchEvent(new Event('afnm-cursor-setting'));
    expect(nativeMode).toHaveBeenCalledTimes(2);
    expect(nativeMode).toHaveBeenLastCalledWith('text');
  });

  it('uses event targets during movement and does not hit-test idle frames', async () => {
    await install();
    const button = target('pointer');
    pointer(button, 'pointerover');
    for (let index = 0; index < 120; index += 1) {
      pointer(button, 'pointerrawupdate');
      pointer(button, 'pointermove');
      frame();
    }
    for (let index = 0; index < 120; index += 1) frame();

    expect(hitTest).not.toHaveBeenCalled();
    expect(nativeMode).toHaveBeenCalledTimes(1);
  });

  it('updates stationary styles and boundary targets without hit-testing', async () => {
    await install();
    const button = target('pointer');
    pointer(button, 'pointerover');
    expect(nativeMode).toHaveBeenCalledTimes(1);

    button.style.setProperty(cursorModeProperty, 'not-allowed');
    await Promise.resolve();
    frame();
    expect(nativeMode).toHaveBeenCalledTimes(2);

    const input = target('text');
    button.remove();
    pointer(input, 'pointerover');
    frame();
    expect(nativeMode).toHaveBeenCalledTimes(3);
    expect(hitTest).not.toHaveBeenCalled();
  });

  it('hit-tests IPC positions once and refreshes the target after capture release', async () => {
    const position = await install();
    const button = target('grab');
    hitTest.mockReturnValue(button);
    position(100, 100);
    for (let index = 0; index < 60; index += 1) frame();
    expect(hitTest).toHaveBeenCalledTimes(1);

    captured.add(button);
    pointer(button, 'pointermove');
    const input = target('text');
    hitTest.mockReturnValue(input);
    captured.delete(button);
    pointer(button, 'lostpointercapture');
    frame();
    expect(hitTest).toHaveBeenCalledTimes(2);
    expect(nativeMode).toHaveBeenCalledTimes(2);

    position(-1, -1);
    frame();
    expect(hitTest).toHaveBeenCalledTimes(2);
  });

  it('refreshes a stationary target once when scene elements change', async () => {
    await install();
    const button = target('pointer');
    await Promise.resolve();
    pointer(button, 'pointerover');
    frame();
    expect(hitTest).not.toHaveBeenCalled();

    const input = target('text');
    hitTest.mockReturnValue(input);
    button.remove();
    await Promise.resolve();
    for (let index = 0; index < 60; index += 1) frame();
    expect(hitTest).toHaveBeenCalledTimes(1);
    expect(nativeMode).toHaveBeenCalledTimes(2);

    input.style.transform = 'translateX(1px)';
    input.textContent = 'Updated text';
    await Promise.resolve();
    frame();
    expect(hitTest).toHaveBeenCalledTimes(1);
  });

  it('does not reparse overlay styles on every map pan frame (issue #12486)', async () => {
    await install();
    const overlay = target('pointer');
    overlay.style.position = 'absolute';
    overlay.style.width = '600px';
    overlay.style.height = '600px';
    overlay.style.zIndex = '200';
    overlay.style.transform = 'translate(0px, 0px) scale(1)';
    overlay.style.transformOrigin = '0 0';
    await Promise.resolve();
    pointer(overlay, 'pointerover');
    frame();
    hitTest.mockClear();
    const parseStyle = vi.spyOn(CSSStyleDeclaration.prototype, 'cssText', 'set');

    for (let index = 1; index <= 120; index += 1) {
      overlay.style.transform = `translate(${index}px, ${index}px) scale(1)`;
      pointer(overlay, 'pointermove');
      await Promise.resolve();
      frame();
    }

    expect(parseStyle).not.toHaveBeenCalled();
    expect(hitTest).not.toHaveBeenCalled();
    expect(nativeMode).toHaveBeenCalledTimes(1);
  });

  it('still refreshes hit testing when geometry changes along with a transform', async () => {
    await install();
    const overlay = target('pointer');
    overlay.style.transform = 'translateX(0px)';
    overlay.style.width = '600px';
    const uncovered = target('text');
    await Promise.resolve();
    pointer(overlay, 'pointerover');
    frame();
    hitTest.mockClear();
    hitTest.mockReturnValue(uncovered);

    overlay.style.transform = 'translateX(100px)';
    overlay.style.width = '100px';
    await Promise.resolve();
    frame();

    expect(hitTest).toHaveBeenCalledTimes(1);
    expect(nativeMode).toHaveBeenLastCalledWith('text');
  });
});
