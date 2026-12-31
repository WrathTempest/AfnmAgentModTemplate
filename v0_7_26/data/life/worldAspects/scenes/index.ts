import type { WorldAspectRendering } from '../../../../types/worldAspectRendering';
import { roadScenes } from './road';
import { workScenes } from './work';
import { frontierScenes } from './frontier';
import { combatScenes } from './combat';
import type { WorldScene } from '../../../../types/worldScene';
import { artsScenes } from './arts';
import { bondsScenes } from './bonds';
import { companionsScenes } from './companions';
import { craftsScenes } from './crafts';
import { encounterScenes } from './encounters';
import { journeysScenes } from './journeys';
import { questsScenes } from './quests';
import { storiesScenes } from './stories';

import { heartlandScenes } from './heartland';
import { iceScenes } from './ice';
import { infestedScenes } from './infested';
import { unshapedScenes } from './unshaped';

/** Available in every province alongside its landscape's own scene pool. */
export const soloScenes: readonly WorldScene[] = [
  ...artsScenes,
  ...craftsScenes,
  ...journeysScenes,
  ...storiesScenes,
  ...companionsScenes,
  ...questsScenes,
];

export const sharedScenes: readonly WorldScene[] = [
  ...soloScenes,
  ...bondsScenes,
  ...encounterScenes,
  ...roadScenes,
  ...workScenes,
  ...combatScenes,
  ...frontierScenes,
];

/** These landscapes can host travellers without a registered aspect. */
export const landscapeScenes = {
  heartland: heartlandScenes,
  ice: iceScenes,
  infested: infestedScenes,
  unshaped: unshapedScenes,
};

/** Gather common encounters and the scenes supplied by the current terrain. */
export function worldScenePool(
  landscape: Pick<WorldAspectRendering, 'scenes'> | keyof typeof landscapeScenes,
): readonly WorldScene[] {
  const local = typeof landscape === 'string' ? landscapeScenes[landscape] : landscape.scenes;
  return [...sharedScenes, ...local];
}
