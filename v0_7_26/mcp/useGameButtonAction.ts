import { useLayoutEffect, useRef, type RefObject } from 'react';
import { registerGameAction } from './gameActions';
import { isGameSurfaceAvailable } from './gameSurface';

/** Invoke the game's callback directly. No synthetic input or Redux dispatch API. */
export function useGameButtonAction(
  element: RefObject<HTMLElement | null>,
  priority: number,
  disabled: boolean | undefined,
  run: (() => void) | undefined,
  label?: string,
) {
  const latest = useRef({ priority, disabled, run, label });
  useLayoutEffect(() => {
    latest.current = { priority, disabled, run, label };
  });
  useLayoutEffect(
    () =>
      registerGameAction(() => {
        const button = element.current;
        const current = latest.current;
        if (
          !button ||
          !current.run ||
          current.disabled ||
          button.matches(':disabled, [aria-disabled="true"]') ||
          !isGameSurfaceAvailable(button)
        )
          return;
        const label =
          current.label || button.getAttribute('aria-label') || button.textContent?.trim();
        if (!label) return;
        return { label, priority: current.priority, run: current.run };
      }),
    [element],
  );
}
