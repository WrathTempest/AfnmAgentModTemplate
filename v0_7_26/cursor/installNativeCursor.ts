import { cursorArt, resolveCursorMode, type CursorMode } from './cursorModes';
import { cursorModeProperty } from './cursorPolicy';

export interface NativeCursorImage {
  mode: string;
  x: number;
  y: number;
  rgba: Uint8Array;
}

export type NativeCursorInitializer = (
  images: NativeCursorImage[],
) => Promise<((mode: CursorMode) => void) | null>;

/** Resolves cursor shapes outside React. Movement and drawing belong to the
 * native backend. Unsupported platforms and failures use the system cursor. */
export async function installNativeCursor(
  initializeNative?: NativeCursorInitializer,
  isEnabled: () => boolean = () => true,
): Promise<(x: number, y: number) => void> {
  if (!document.body) {
    await new Promise<void>((resolve) => {
      window.addEventListener('DOMContentLoaded', () => resolve(), {
        once: true,
      });
    });
  }

  const defaults = document.createElement('style');
  defaults.textContent = `
    :where(a[href], button, select, summary, [role="button"],
      input[type="checkbox"], input[type="radio"]) { cursor: pointer; }
    :where(input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]),
      textarea, [contenteditable="true"]) { cursor: text; }
    :where(:disabled, [aria-disabled="true"]) { cursor: default; }
  `;
  document.head.prepend(defaults);

  if (!initializeNative) return () => {};
  const images = new Map<CursorMode, HTMLImageElement>();
  await Promise.all(
    Object.entries(cursorArt).map(async ([mode, art]) => {
      const image = new Image();
      image.src = art.source;
      await image.decode();
      images.set(resolveCursorMode(mode), image);
    }),
  );
  let nativeMode: ((mode: CursorMode) => void) | null = null;
  {
    const staging = document.createElement('canvas');
    staging.width = staging.height = 48;
    const stagingContext = staging.getContext('2d', { willReadFrequently: true });
    if (!stagingContext) throw new Error('Unable to prepare native cursor images');
    const nativeImages: NativeCursorImage[] = [];
    for (const [mode, image] of images) {
      stagingContext.clearRect(0, 0, 48, 48);
      stagingContext.drawImage(image, 0, 0, 48, 48);
      const art = cursorArt[mode];
      nativeImages.push({
        mode,
        x: art.x,
        y: art.y,
        rgba: new Uint8Array(stagingContext.getImageData(0, 0, 48, 48).data),
      });
    }
    nativeMode = await initializeNative(nativeImages);
  }
  if (!nativeMode) return () => {};

  let x = -1;
  let y = -1;
  let visible = false;
  let drawnMode: CursorMode | undefined;
  let captureTarget: Element | null = null;
  let hoverTarget: Element | null = null;
  let targetNeedsRefresh = false;
  let dragging = false;
  let viewportWidth = innerWidth;
  let viewportHeight = innerHeight;
  let renderFrame = 0;

  function render(): void {
    if (!nativeMode || !isEnabled() || !visible) return;
    if (!captureTarget && (targetNeedsRefresh || (hoverTarget && !hoverTarget.isConnected))) {
      hoverTarget = document.elementFromPoint(x, y);
      targetNeedsRefresh = false;
    }
    // Pointer events already include Chromium's hit-test result. Only repeat
    // the hit test after scene structure or scrolling invalidates that target.
    const target = captureTarget ?? hoverTarget;
    const requested = target ? getComputedStyle(target).getPropertyValue(cursorModeProperty) : '';
    const mode = dragging ? 'grabbing' : resolveCursorMode(requested);
    if (drawnMode !== mode) {
      nativeMode(mode);
      drawnMode = mode;
    }
  }

  // Pointer hardware can report movement far more often than the display can
  // paint. Keep the latest position, but do cursor style resolution and DOM
  // writes at most once per frame.
  function scheduleRender(): void {
    if (renderFrame !== 0) return;
    renderFrame = requestAnimationFrame(() => {
      renderFrame = 0;
      render();
    });
  }

  function position(
    nextX: number,
    nextY: number,
    target?: Element | null,
    deferRender = false,
  ): void {
    x = nextX;
    y = nextY;
    visible = x >= 0 && y >= 0 && x < viewportWidth && y < viewportHeight;
    // Startup/focus IPC and resizes have no pointer-event target. Only those
    // explicit updates need a hit test; ordinary input supplies its target.
    hoverTarget = visible
      ? target === undefined
        ? document.elementFromPoint(x, y)
        : target
      : null;
    targetNeedsRefresh = false;
    // Resolve the initial shape immediately, including the preload's startup IPC.
    // Raw and ordinary move events are coalesced to one update per display frame.
    if (drawnMode === undefined || !deferRender) render();
    else scheduleRender();
  }

  window.addEventListener('resize', () => {
    viewportWidth = innerWidth;
    viewportHeight = innerHeight;
    position(x, y);
  });

  function pointer(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;
    captureTarget =
      event.target instanceof Element && event.target.hasPointerCapture(event.pointerId)
        ? event.target
        : null;
    position(
      event.clientX,
      event.clientY,
      event.target instanceof Element ? event.target : null,
      event.type === 'pointerrawupdate' ||
        event.type === 'pointermove' ||
        event.type === 'pointerup',
    );
  }
  // Unlike pointermove, raw updates need not wait for frame-aligned delivery.
  // Keep pointermove too for browsers without raw updates and existing drag handlers.
  window.addEventListener(
    'pointerrawupdate',
    (event) => {
      if (event instanceof PointerEvent) pointer(event);
    },
    { capture: true, passive: true },
  );
  window.addEventListener('pointermove', pointer, true);
  window.addEventListener('pointerover', pointer, true);
  window.addEventListener('pointerdown', pointer, true);
  window.addEventListener('pointerup', pointer, true);
  window.addEventListener(
    'lostpointercapture',
    () => {
      captureTarget = null;
      hoverTarget = visible ? document.elementFromPoint(x, y) : null;
      targetNeedsRefresh = false;
      scheduleRender();
    },
    true,
  );
  window.addEventListener(
    'pointerout',
    (event) => {
      if (event.relatedTarget === null && !captureTarget) {
        visible = false;
        hoverTarget = null;
        render();
      } else if (event.relatedTarget instanceof Element) {
        hoverTarget = event.relatedTarget;
        scheduleRender();
      }
    },
    true,
  );
  window.addEventListener('blur', () => {
    visible = false;
    render();
  });

  // Chromium's middle-button autoscroll uses a native cursor outside CSS.
  window.addEventListener(
    'mousedown',
    (event) => {
      if (nativeMode && isEnabled() && event.button === 1) event.preventDefault();
    },
    true,
  );

  // Keep HTML draggable interactions in the renderer. Starting an OS drag loop
  // would replace our cursor with the platform's drag/drop cursor. Existing
  // React drag handlers (the mod reorder list) receive equivalent DOM events.
  let candidate: HTMLElement | null = null;
  let dragSource: HTMLElement | null = null;
  let dragTarget: Element | null = null;
  let startX = 0;
  let startY = 0;
  let transfer: DataTransfer | null = null;
  const dispatchDrag = (target: Element, type: string): boolean =>
    target.dispatchEvent(
      new DragEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        dataTransfer: transfer,
      }),
    );
  window.addEventListener(
    'dragstart',
    (event) => {
      if (nativeMode && isEnabled() && event.isTrusted) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true,
  );
  window.addEventListener(
    'pointerdown',
    (event) => {
      if (!nativeMode || !isEnabled() || event.button !== 0 || !(event.target instanceof Element))
        return;
      const element = event.target.closest('[draggable="true"]');
      candidate = element instanceof HTMLElement ? element : null;
      // Preserve mouse events and focus for controls inside draggable rows.
      // The dragstart listener above already prevents the native drag loop.
      startX = event.clientX;
      startY = event.clientY;
    },
    true,
  );
  window.addEventListener(
    'pointermove',
    (event) => {
      if (candidate && !dragSource && Math.hypot(x - startX, y - startY) >= 5) {
        transfer = new DataTransfer();
        if (dispatchDrag(candidate, 'dragstart')) {
          dragSource = candidate;
          dragging = true;
        }
        candidate = null;
      }
      if (!dragSource) return;
      event.preventDefault();
      dispatchDrag(dragSource, 'drag');
      const target = document.elementFromPoint(x, y);
      if (target !== dragTarget) {
        if (dragTarget) dispatchDrag(dragTarget, 'dragleave');
        if (target) dispatchDrag(target, 'dragenter');
        dragTarget = target;
      }
      if (target) dispatchDrag(target, 'dragover');
      scheduleRender();
    },
    true,
  );
  const endDrag = (drop: boolean): void => {
    if (dragSource) {
      if (drop && dragTarget) dispatchDrag(dragTarget, 'drop');
      dispatchDrag(dragSource, 'dragend');
    }
    candidate = null;
    dragSource = null;
    dragTarget = null;
    transfer = null;
    dragging = false;
    scheduleRender();
  };
  window.addEventListener('pointerup', () => endDrag(true), true);
  window.addEventListener('pointercancel', () => endDrag(false), true);
  window.addEventListener('blur', () => endDrag(false));

  // A stationary pointer may not receive boundary events when a screen,
  // dialog, or hovered element's cursor style changes. Re-evaluate on those
  // changes instead of forcing a computed-style read on every animation frame.
  const cursorAffectingStyles = [
    cursorModeProperty,
    'bottom',
    'display',
    'height',
    'left',
    'opacity',
    'pointer-events',
    'position',
    'right',
    'top',
    'visibility',
    'width',
    'z-index',
  ];
  const transformDeclarations = /(?:^|;)\s*transform(?:-origin)?\s*:[^;]*/g;
  new MutationObserver((records) => {
    let shouldRender = false;
    for (const record of records) {
      if (
        record.type === 'attributes' &&
        record.attributeName === 'style' &&
        record.target instanceof Element
      ) {
        const currentStyle = record.target.getAttribute('style') ?? '';
        const previousStyle = record.oldValue ?? '';
        // Map overlays change their transform every pan frame. These properties
        // are already ignored below, so skip them before reparsing the whole style.
        if (
          currentStyle.replace(transformDeclarations, '') ===
          previousStyle.replace(transformDeclarations, '')
        ) {
          continue;
        }
        if (
          !cursorAffectingStyles.some(
            (property) => currentStyle.includes(property) || previousStyle.includes(property),
          )
        ) {
          continue;
        }
        const style = document.createElement('div').style;
        style.cssText = previousStyle;
        const previousCursorMode = style.getPropertyValue(cursorModeProperty);
        const previousValues = cursorAffectingStyles.map((property) =>
          style.getPropertyValue(property),
        );
        style.removeProperty(cursorModeProperty);
        const previousStyleWithoutCursorMode = style.cssText;
        style.cssText = currentStyle;
        const cursorModeChanged = style.getPropertyValue(cursorModeProperty) !== previousCursorMode;
        if (
          cursorAffectingStyles.every(
            (property, index) => style.getPropertyValue(property) === previousValues[index],
          )
        ) {
          continue;
        }
        style.removeProperty(cursorModeProperty);
        if (cursorModeChanged && style.cssText === previousStyleWithoutCursorMode) {
          shouldRender = true;
          continue;
        }
      }

      if (record.type === 'childList') {
        const added = [...record.addedNodes].filter(
          (node): node is Element => node instanceof Element,
        );
        const removed = [...record.removedNodes].filter(
          (node): node is Element => node instanceof Element,
        );
        const hoveredTargetRemoved =
          hoverTarget !== null &&
          removed.some((node) => node === hoverTarget || node.contains(hoverTarget));
        const newContentMayCoverPointer = added.some(
          (node) => node !== hoverTarget && !node.contains(hoverTarget),
        );
        if (hoveredTargetRemoved || newContentMayCoverPointer) {
          targetNeedsRefresh = true;
          shouldRender = true;
        } else if (added.some((node) => hoverTarget !== null && node.contains(hoverTarget))) {
          // A new ancestor can change the hovered element's inherited cursor style.
          shouldRender = true;
        }
      } else if (record.type === 'attributes') {
        shouldRender = true;
        targetNeedsRefresh = true;
      }
    }
    if (shouldRender) scheduleRender();
  }).observe(document.body, {
    attributes: true,
    attributeOldValue: true,
    attributeFilter: [
      'aria-disabled',
      'class',
      'contenteditable',
      'disabled',
      'draggable',
      'href',
      'role',
      'style',
      'type',
    ],
    childList: true,
    subtree: true,
  });
  window.addEventListener(
    'scroll',
    () => {
      targetNeedsRefresh = true;
      scheduleRender();
    },
    true,
  );
  document.addEventListener(
    'toggle',
    () => {
      targetNeedsRefresh = true;
      scheduleRender();
    },
    true,
  );
  window.addEventListener('afnm-cursor-native-failed', () => {
    nativeMode = null;
  });
  window.addEventListener('afnm-cursor-setting', () => {
    drawnMode = undefined;
    render();
  });
  document.addEventListener('focusin', scheduleRender, true);
  document.addEventListener('focusout', scheduleRender, true);
  return position;
}
