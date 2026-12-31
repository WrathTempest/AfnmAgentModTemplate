import { useLayoutEffect, useState } from 'react';

export function useVictoryDialogVisibility() {
  const [hidden, setHidden] = useState(false);

  useLayoutEffect(() => {
    if (!hidden) return;

    const consume = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const restore = (event: Event) => {
      consume(event);
      setHidden(false);
    };
    const onKey = (event: KeyboardEvent) => {
      // Leave screenshot shortcuts available without forwarding keys to game
      // controls or allowing focused buttons to generate keyboard clicks.
      event.stopImmediatePropagation();
      if (['Enter', ' ', 'Tab', 'Escape'].includes(event.key)) event.preventDefault();
    };
    const onControllerInput = (event: Event) => {
      consume(event);
      const detail: unknown = event instanceof CustomEvent ? event.detail : undefined;
      if (
        detail &&
        typeof detail === 'object' &&
        'buttonPressed' in detail &&
        detail.buttonPressed === true
      ) {
        setHidden(false);
      }
    };
    // Keep the modal mounted, and swallow the whole gesture before restoring
    // it so the restoring click cannot claim rewards or activate another UI.
    const blockedEvents = [
      'pointerdown',
      'pointerup',
      'mousedown',
      'mouseup',
      'touchstart',
      'contextmenu',
      // Tooltips render through portals outside the transparent dialog.
      // Block hover dispatch too, including React's enter/leave synthesis.
      'mouseover',
      'mouseout',
      'mouseenter',
      'mouseleave',
      'mousemove',
      'pointerover',
      'pointerout',
      'pointerenter',
      'pointerleave',
      'pointermove',
    ];
    const restoreEvents = ['click', 'auxclick', 'touchend'];
    for (const name of blockedEvents)
      window.addEventListener(name, consume, { capture: true, passive: false });
    for (const name of restoreEvents)
      window.addEventListener(name, restore, { capture: true, passive: false });
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKey, true);
    window.addEventListener('controllerinput', onControllerInput, true);
    return () => {
      for (const name of blockedEvents) window.removeEventListener(name, consume, true);
      for (const name of restoreEvents) window.removeEventListener(name, restore, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('keyup', onKey, true);
      window.removeEventListener('controllerinput', onControllerInput, true);
    };
  }, [hidden]);

  return { hidden, hide: () => setHidden(true) };
}
