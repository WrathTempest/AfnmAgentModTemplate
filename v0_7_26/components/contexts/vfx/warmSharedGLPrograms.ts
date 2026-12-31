import { BUTTON_SHINE_PROGRAM, BUTTON_TEXT_SHINE_PROGRAM } from '../../mui/buttonShineRenderer';
import { ITEM_SHINE_PROGRAM } from '../../../screens/event/itemShineRenderer';
import { SPIRIT_STONE_PROGRAM } from '../../../screens/event/spiritStoneRenderer';
import { LOOT_BURST_PROGRAM } from '../../../screens/combat/lootBurstShader';
import { HARVEST_BURST_PROGRAM } from '../../../screens/herbGarden/harvestBurstShader';
import {
  BREAKTHROUGH_VERTEX_SHADER,
  BREAKTHROUGH_FRAGMENT_SHADER,
} from '../../../screens/cultivation/components/breakthroughShader';
import { prepareSharedGLProgram } from './sharedGL';
import { isWebGLEnabled } from './webglGate';

const commonPrograms = [
  BUTTON_SHINE_PROGRAM,
  BUTTON_TEXT_SHINE_PROGRAM,
  ITEM_SHINE_PROGRAM,
  SPIRIT_STONE_PROGRAM,
  LOOT_BURST_PROGRAM,
  HARVEST_BURST_PROGRAM,
  {
    key: 'cultivation-breakthrough',
    vertSrc: BREAKTHROUGH_VERTEX_SHADER,
    fragSrc: BREAKTHROUGH_FRAGMENT_SHADER,
  },
];

function waitForIdle(signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    const idle = typeof window.requestIdleCallback === 'function';
    const finish = () => {
      signal.removeEventListener('abort', abort);
      resolve(!signal.aborted);
    };
    const handle = idle ? window.requestIdleCallback(finish) : window.setTimeout(finish, 50);
    function abort() {
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      finish();
    }
    signal.addEventListener('abort', abort, { once: true });
  });
}

/** Warm one program at a time between foreground work, using the live shared context. */
export async function warmSharedGLPrograms(signal: AbortSignal): Promise<void> {
  for (const program of commonPrograms) {
    if (!(await waitForIdle(signal)) || !isWebGLEnabled()) return;
    if (!(await prepareSharedGLProgram(program, signal))) return;
  }
}
