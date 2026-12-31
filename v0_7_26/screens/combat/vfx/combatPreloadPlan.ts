import type { Buff, BuffEffect } from '../../../types/buff';
import type { CurrentCombatState } from '../../../types/combat';
import type { CombatEntity, EnemyEntity, Stance } from '../../../types/entity';
import type { InventoryItemState } from '../../../types/reduxState';
import type { Scaling } from '../../../types/stat';
import type { Technique, TechniqueEffect } from '../../../types/technique';
import {
  artefactVisualTechnique,
  buffVisualTechnique,
  inferredMetadata,
} from '../../../combat/presentationVfx';
import { getFullItem } from '../../../util/getFullItem';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { resolveStanceSlots } from '../../../util/resolveStanceSlots';
import { waitTechnique } from '../../../data/techniques/none/waitTechnique';
import { soundEffectMap } from '../../../data/audio/soundEffects';
import { itemMap } from '../../../data/items/items';
import type { SoundEffectName } from '../../../types/audio';

export interface CombatPreloadContent {
  techniques: Technique[];
  /** Triggered effects choose their visual variant when the release is recorded. */
  dynamicTechniques?: Technique[];
  images: string[];
  sounds: string[];
}

export interface CombatPreloadActor extends Pick<
  CombatEntity,
  | 'image'
  | 'supportImage'
  | 'defensiveImage'
  | 'utilityImage'
  | 'aggressiveImage'
  | 'offensiveImage'
  | 'hitImage'
  | 'stance'
  | 'stances'
  | 'buffs'
  | 'artefacts'
  | 'vfxCues'
> {
  party?: CombatPreloadActor[];
}
export interface CombatPreloadState extends Pick<
  CurrentCombatState,
  'player' | 'enemies' | 'allPhases'
> {
  combatState?: CurrentCombatState['combatState'];
  playerState: CombatPreloadActor | undefined;
  enemyState: CombatPreloadActor | undefined;
}

function isBuff(value: unknown): value is Buff {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'icon' in value &&
    typeof value.icon === 'string' &&
    'canStack' in value &&
    typeof value.canStack === 'boolean' &&
    'stacks' in value &&
    typeof value.stacks === 'number'
  );
}

/** Follow declared combat dependencies, without walking runtime back-references or simulating a round. */
export function combatPreloadContent(
  state: CombatPreloadState,
  inventory: readonly InventoryItemState[],
  opening: boolean,
): CombatPreloadContent {
  const techniques = new Set<Technique>();
  const dynamicTechniques = new Set<Technique>();
  const images = new Set<string>();
  const sounds = new Set<string>();
  const seen = new Map<object, Set<Stance>>();
  const enemies = new Set<EnemyEntity>();
  const entities = new Set<CombatPreloadActor>();
  const imageNodes = new Set<object>();
  const fresh = (value: object, stance: Stance) => {
    const owners = seen.get(value) ?? new Set<Stance>();
    if (owners.has(stance)) return false;
    owners.add(stance);
    seen.set(value, owners);
    return true;
  };
  const addSound = (name: SoundEffectName) => {
    const sound = soundEffectMap[name];
    sounds.add(sound.file);
    for (const file of sound.variants ?? []) sounds.add(file);
  };
  const visitImage = (value: unknown): void => {
    if (typeof value !== 'object' || value === null || imageNodes.has(value)) return;
    imageNodes.add(value);
    const entries: [string, unknown][] = Object.entries(value);
    for (const [key, child] of entries) {
      if ((key === 'image' || key.endsWith('Image')) && typeof child === 'string' && child)
        images.add(child);
      else visitImage(child);
    }
  };
  const visitScaling = (value: Scaling | undefined, stance: Stance): void => {
    if (!value || !fresh(value, stance)) return;
    if (value.buff) visitBuff(value.buff, stance);
    for (const child of [value.multiplier, value.max, value.scalingMax])
      if (typeof child === 'object') visitScaling(child, stance);
  };
  const visitEffects = (
    effects: readonly (TechniqueEffect | BuffEffect)[],
    stance: Stance,
  ): void => {
    for (const effect of effects) {
      if (!fresh(effect, stance)) continue;
      if ('buff' in effect && isBuff(effect.buff)) visitBuff(effect.buff, stance);
      if ('source' in effect && isBuff(effect.source)) visitBuff(effect.source, stance);
      if ('target' in effect && isBuff(effect.target)) visitBuff(effect.target, stance);
      if (effect.condition?.kind === 'buff' && isBuff(effect.condition.buff))
        visitBuff(effect.condition.buff, stance);
      if ('amount' in effect) visitScaling(effect.amount, stance);
      if ('hits' in effect) visitScaling(effect.hits, stance);
      if (effect.kind === 'defer') visitEffects(effect.effects, stance);
    }
  };
  const visitTechnique = (technique: Technique, stance: Stance): void => {
    if (!fresh(technique, stance)) return;
    techniques.add(technique);
    visitEffects(technique.effects, stance);
    for (const trigger of technique.triggeredEffects ?? []) {
      techniques.add({ ...technique, effects: trigger.effects, triggeredEffects: undefined });
      visitEffects(trigger.effects, stance);
    }
    for (const cost of [...(technique.costs ?? []), ...(technique.requirements ?? [])])
      if (isBuff(cost.buff)) visitBuff(cost.buff, stance);
  };
  function visitBuff(buff: Buff, stance: Stance): void {
    if (!fresh(buff, stance)) return;
    if (opening) visitImage(buff.combatImage);
    const buckets = [
      buff.beforeTechniqueEffects,
      buff.afterTechniqueEffects,
      buff.onStackGainEffects,
      buff.onRoundEffects,
      buff.onRoundStartEffects,
      buff.onCombatStartEffects,
      buff.guardianIntercept?.onDestroyed,
      ...(buff.interceptBuffEffects ?? []).map((entry) => entry.effects),
      ...(buff.triggeredBuffEffects ?? []).map((entry) => entry.effects),
      ...(buff.blockTriggerEffects ?? []).map((entry) => entry.effects),
      ...(buff.damageInterceptorEffects ?? []).map((entry) => entry.effects),
      ...(buff.techniqueAmplifierEffects ?? []).map((entry) => entry.effects),
      ...(buff.buffAmplifierEffects ?? []).map((entry) => entry.effects),
    ];
    const effects: BuffEffect[] = [];
    const expanded = new Set<BuffEffect>();
    const expand = (entries: readonly BuffEffect[]) => {
      for (const effect of entries) {
        if (expanded.has(effect)) continue;
        expanded.add(effect);
        if (effect.kind === 'defer') expand(effect.effects);
        else effects.push(effect);
      }
    };
    for (const bucket of buckets) expand(bucket ?? []);
    for (const entries of [...buckets, effects]) {
      if (!entries?.length) continue;
      const projection = buffVisualTechnique(buff, entries, { stance });
      if (projection.effects.length) {
        techniques.add(projection);
        dynamicTechniques.add(projection);
      }
    }
    visitEffects(effects, stance);
    for (const entry of buff.interceptBuffEffects ?? [])
      if (isBuff(entry.buff)) visitBuff(entry.buff, stance);
  }
  const visitStance = (stance: Stance): void => {
    for (const technique of stance.techniques) if (technique) visitTechnique(technique, stance);
  };
  const visitConsumable = (item: {
    name: string;
    icon: string;
    effects: TechniqueEffect[];
  }): void => {
    const technique: Technique = {
      name: item.name,
      icon: item.icon,
      effects: item.effects,
      ...inferredMetadata(item.effects),
    };
    visitTechnique(technique, { name: item.name, techniques: [technique] });
  };
  const visitEntity = (entity: CombatPreloadActor | undefined): void => {
    if (!entity || entities.has(entity)) return;
    entities.add(entity);
    if (opening && entity.image) images.add(entity.image);
    visitStance(entity.stance);
    if (!opening) for (const stance of entity.stances ?? []) visitStance(stance);
    for (const buff of entity.buffs) visitBuff(buff, entity.stance);
    for (const artefact of entity.artefacts) {
      for (const technique of artefact.techniques)
        visitTechnique(artefactVisualTechnique(artefact, technique), entity.stance);
      for (const entry of artefact.buffs ?? []) visitBuff(entry.buff, entity.stance);
    }
    for (const cue of entity.vfxCues ?? []) visitTechnique(cue.technique, entity.stance);
    for (const member of entity.party ?? []) visitEntity(member);
  };
  const visitEnemy = (enemy: EnemyEntity): void => {
    if (enemies.has(enemy)) return;
    enemies.add(enemy);
    for (const entry of enemy.pills ?? []) visitConsumable(entry.pill);
    for (const stance of enemy.stances) visitStance(stance);
    visitEntity(enemy.preconfiguredCombatEntity);
    for (const phase of enemy.phases ?? []) visitEnemy(phase);
    for (const member of enemy.party ?? []) visitEnemy(member);
    for (const buff of enemy.spawnCondition?.buffs ?? [])
      visitBuff(buff, enemy.stances[0] ?? { name: '', techniques: [] });
    for (const desc of [
      enemy.clothing,
      enemy.mount,
      ...(enemy.talismans ?? []),
      ...(enemy.artefacts ?? []),
    ]) {
      if (!desc) continue;
      const item = getFullItem(desc);
      if ('buffs' in item)
        for (const entry of item.buffs ?? []) {
          const buff = isBuff(entry)
            ? entry
            : 'buff' in entry && isBuff(entry.buff)
              ? entry.buff
              : undefined;
          if (buff) visitBuff(buff, enemy.stances[0] ?? { name: '', techniques: [] });
        }
      if (item.kind === 'artefact')
        for (const technique of item.techniques)
          visitTechnique(
            artefactVisualTechnique(item, technique),
            enemy.stances[0] ?? { name: '', techniques: [] },
          );
    }
  };
  const requiredSounds: SoundEffectName[] = [
    'Hit',
    'SpawnImpact',
    'Death',
    'TechniqueFailed',
    'SelectStance',
  ];
  for (const name of requiredSounds) addSound(name);
  visitEntity(state.playerState);
  visitEntity(state.enemyState);
  if (opening) for (const entry of state.enemies[0]?.pills ?? []) visitConsumable(entry.pill);
  const player = state.player;
  if (player) {
    const hasOpening = state.playerState?.stance.techniques.some(
      (technique) => technique.name !== waitTechnique.name,
    );
    const resolved = state.playerState?.stances;
    if (resolved?.length) {
      // The full pass already visited these resolved combat stances above.
      // Rebuilding the stored loadouts repeats cloning and mastery upgrades
      // purely to discover the same art and sound dependencies a second time.
      if (opening && !hasOpening) visitStance(resolved[0]);
    } else {
      const stored = opening
        ? hasOpening
          ? []
          : (player.stances?.slice(0, 1) ?? [])
        : (player.stances ?? []);
      for (const stance of stored)
        visitStance({
          name: stance.name,
          techniques: resolveStanceSlots(
            stance.techniques,
            player.knownTechniques,
            player.realm,
          ).map(techniqueFromKnown),
        });
    }
  }
  if (!opening) {
    for (const enemy of [...state.enemies, ...state.allPhases]) if (enemy) visitEnemy(enemy);
  }
  const immediateItems = new Set(
    player?.autoUseEnabled === false
      ? []
      : player?.currentAutoUseLoadout?.slots.map((slot) => slot.item),
  );
  for (const entry of inventory) {
    if (opening && !immediateItems.has(entry.name)) continue;
    const base = itemMap[entry.name];
    if (!base || !('effects' in base)) continue;
    const item = getFullItem(entry);
    if (
      item.kind === 'concoction' ||
      item.kind === 'consumable' ||
      (item.kind === 'pill' && item.pillKind === 'combat')
    ) {
      visitConsumable(item);
    }
  }
  return {
    techniques: [...techniques],
    dynamicTechniques: [...dynamicTechniques],
    images: [...images],
    sounds: [...sounds],
  };
}
