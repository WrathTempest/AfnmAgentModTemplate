import type { VfxQuality } from '../../../components/contexts/vfx/vfxContext';
import type { VfxSprite, VfxIdentity, VfxAction, TechniqueVfx } from '../../../types/vfx';
import type { CombatPreloadContent } from './combatPreloadPlan';
import { selectTechniqueVfx, stanceIdentities, techniqueVfxDefinitions } from './techniqueVfx';
import { combatSoundFiles } from './combatAudio';
import { ensureVfxSprite } from './choreographyArt';
import { loadVfxImage } from './vfxImages';

export interface CombatPreloadTask {
  name: string;
  key?: string | VfxSprite;
  load: () => Promise<unknown>;
}

export const yieldCombatPreload = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export async function combatPreloadTasks(
  content: CombatPreloadContent,
  quality: VfxQuality,
  opening: boolean,
  prepareSound: (files: readonly string[]) => Promise<void>,
  signal?: AbortSignal,
): Promise<{ tasks: CombatPreloadTask[]; sounds: string[] }> {
  const sprites = new Set<VfxSprite>();
  const dynamic = new Set(content.dynamicTechniques);
  const addSprite = (sprite: VfxSprite | undefined): void => {
    if (!sprite || sprites.has(sprite)) return;
    sprites.add(sprite);
    addSprite(sprite.trail);
  };
  const addAction = (action: VfxAction) => {
    for (const sprite of [action.material, action.trail, action.impact]) addSprite(sprite);
  };
  const addIdentity = (identity: VfxIdentity) => {
    for (const layer of identity.layers) addSprite(layer.sprite);
    for (const sprite of identity.particles?.sprites ?? []) addSprite(sprite);
    addSprite(identity.body?.sprite);
    addSprite(identity.ribbons?.sprite);
  };
  const definitions = new Set<TechniqueVfx>();
  let deadline = performance.now() + 4;
  for (const technique of content.techniques) {
    if (performance.now() >= deadline) {
      await yieldCombatPreload();
      if (signal?.aborted) return { tasks: [], sounds: [] };
      deadline = performance.now() + 4;
    }
    // Triggered buffs choose their effects at execution time. Prepare their
    // actual release in the arena instead of decoding every possible sheet.
    if (opening && quality !== 'off' && !dynamic.has(technique))
      for (const selected of selectTechniqueVfx({ technique, attack: true }))
        addAction(selected.action);
    const resolved = techniqueVfxDefinitions(technique);
    for (const definition of resolved) definitions.add(definition);
    if (opening && quality === 'high' && !dynamic.has(technique))
      for (const identity of stanceIdentities(technique, resolved)) addIdentity(identity);
  }
  const sounds = [
    ...new Set([...content.sounds, ...combatSoundFiles(content.techniques, definitions)]),
  ];
  const audio: CombatPreloadTask[] = sounds.map((file) => ({
    name: file,
    key: file,
    load: () => prepareSound([file]),
  }));
  const visual: CombatPreloadTask[] = [
    ...[...sprites].map((sprite) => ({
      name: sprite.image,
      key: sprite,
      load: () => ensureVfxSprite(sprite),
    })),
    ...(opening ? content.images : []).map((image) => ({
      name: image,
      key: image,
      load: () => loadVfxImage(image),
    })),
  ];
  // Interleave decoded sound and prepared art so neither monopolises the opening queue.
  const tasks: CombatPreloadTask[] = [];
  for (let i = 0; i < Math.max(audio.length, visual.length); i++) {
    if (audio[i]) tasks.push(audio[i]);
    if (visual[i]) tasks.push(visual[i]);
  }
  return { tasks, sounds };
}

/** Bound network/decode work and yield between registrations. A slow task never holds the other workers. */
export async function runCombatPreload(
  tasks: readonly CombatPreloadTask[],
  concurrency: number,
  signal: AbortSignal,
): Promise<CombatPreloadTask[]> {
  let next = 0;
  const failed: CombatPreloadTask[] = [];
  await Promise.all(
    Array.from({ length: Math.min(concurrency, tasks.length) }, async () => {
      while (!signal.aborted) {
        const task = tasks[next++];
        if (!task) return;
        try {
          await task.load();
        } catch (error: unknown) {
          failed.push(task);
          console.warn('Combat effect could not preload', task.name, error);
        }
        await yieldCombatPreload();
      }
    }),
  );
  return failed;
}
