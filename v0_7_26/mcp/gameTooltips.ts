import type { GameDataRow } from './readGameState';
import { isGameSurfaceAvailable } from './gameSurface';

interface ScreenTooltip {
  element: HTMLElement;
  label: () => string;
  text: () => string;
}
const tooltips = new Map<string, ScreenTooltip>();
export function registerScreenTooltip(id: string, tooltip: ScreenTooltip): () => void {
  tooltips.set(id, tooltip);
  return () => {
    tooltips.delete(id);
  };
}
/** Only renders requested, visible tooltip providers. No hover, focus or input is sent. */
export function screenTooltipRows(): GameDataRow[] {
  return [...tooltips].flatMap(([id, tooltip]) => {
    if (!isGameSurfaceAvailable(tooltip.element)) return [];
    const label = tooltip.label();
    return [{ id, summary: { label }, details: () => ({ label, text: tooltip.text() }) }];
  });
}
