// Embed the original PNG bytes in the preload bundle. Cursor startup does not
// depend on renderer asset URLs, network requests or the WebP conversion plugin.
import arrow from '../assets/gameCursor.png?inline';
import pointer from '../assets/gameCursorPointer.png?inline';
import grab from '../assets/gameCursorGrab.png?inline';
import grabbing from '../assets/gameCursorGrabbing.png?inline';
import move from '../assets/gameCursorMove.png?inline';
import crosshair from '../assets/gameCursorCrosshair.png?inline';
import notAllowed from '../assets/gameCursorNotAllowed.png?inline';
import help from '../assets/gameCursorHelp.png?inline';
import text from '../assets/gameCursorText.png?inline';

interface CursorArt {
  source: string;
  x: number;
  y: number;
}

export const cursorArt = {
  default: { source: arrow, x: 0, y: 6 },
  pointer: { source: pointer, x: 4, y: 6 },
  grab: { source: grab, x: 24, y: 5 },
  grabbing: { source: grabbing, x: 24, y: 23 },
  move: { source: move, x: 24, y: 24 },
  crosshair: { source: crosshair, x: 24, y: 24 },
  'not-allowed': { source: notAllowed, x: 24, y: 24 },
  help: { source: help, x: 16, y: 4 },
  text: { source: text, x: 24, y: 24 },
} satisfies Record<string, CursorArt>;

export type CursorMode = keyof typeof cursorArt;

export function resolveCursorMode(value: string): CursorMode {
  // Also understand URL cursors: their final keyword describes the mode.
  const keyword = value.split(',').at(-1)?.trim() ?? '';
  switch (keyword) {
    case 'pointer':
    case 'grab':
    case 'grabbing':
    case 'move':
    case 'crosshair':
    case 'not-allowed':
    case 'help':
    case 'text':
      return keyword;
    case 'vertical-text':
      return 'text';
    case 'no-drop':
      return 'not-allowed';
    case 'all-scroll':
    case 'col-resize':
    case 'row-resize':
    case 'e-resize':
    case 'w-resize':
    case 'n-resize':
    case 's-resize':
    case 'ne-resize':
    case 'nw-resize':
    case 'se-resize':
    case 'sw-resize':
    case 'ew-resize':
    case 'ns-resize':
    case 'nesw-resize':
    case 'nwse-resize':
      return 'move';
    default:
      return 'default';
  }
}
