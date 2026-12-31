import type { Buff, BuffEffect } from '../types/buff';
import type { CombatEntity } from '../types/entity';
import type { Technique, TechniqueEffect } from '../types/technique';
import type { CombatVfxCue } from '../types/combatVfx';
import type { ArtefactItem, ArtefactTechnique } from '../types/item';
import type { RealTechniqueElement } from '../types/element';
import type { Scaling } from '../types/stat';
import { getTechniqueTypes } from '../util/techniqueTypes';
import type { VfxModifier } from '../types/vfx';
import { getBuffCombatImage } from '../util/buffCombatImage';
import { celestialHexahedronVfx } from '../data/vfx/signatures/celestial-hexahedron';

export function activeVfxModifiers(
  source: Pick<CombatEntity, 'buffs' | '_buffIndexes'>,
): VfxModifier[] {
  const modifiers: VfxModifier[] = [];
  for (const buff of source._buffIndexes?.vfxModifiers ?? source.buffs) {
    const state = buff.vfxState;
    if (!state?.modifier || !(buff.stacks > 0)) continue;
    const active = state.active;
    if (!active || (buff.internalState?.[active.key] ?? 0) >= active.minimum) {
      modifiers.push(state.modifier);
    }
  }
  return modifiers;
}

function referencedBuffs(effects: readonly TechniqueEffect[]): Buff[] {
  const buffs: Buff[] = [];
  for (const effect of effects) {
    let seen: Set<Scaling> | undefined;
    const scaling = (value: Scaling | undefined) => {
      if (!value || (!value.buff && !value.multiplier && !value.max && !value.scalingMax)) return;
      if (seen?.has(value)) return;
      (seen ??= new Set()).add(value);
      if (value.buff) buffs.push(value.buff);
      scaling(value.multiplier);
      scaling(value.max);
      scaling(value.scalingMax);
    };
    if ('buff' in effect) buffs.push(effect.buff);
    if (effect.condition?.kind === 'buff' && typeof effect.condition.buff !== 'string')
      buffs.push(effect.condition.buff);
    if (effect.kind === 'convertSelf' || effect.kind === 'mergeSelf')
      buffs.push(effect.source, effect.target);
    if ('amount' in effect) scaling(effect.amount);
    if ('hits' in effect) scaling(effect.hits);
  }
  return buffs;
}

export function inferredMetadata(
  effects: readonly TechniqueEffect[],
): Pick<Technique, 'type' | 'noneType'> {
  const buffs = referencedBuffs(effects);
  if (!buffs.length) return { type: 'none', noneType: 'Qi' };
  const origin = buffs.find((buff) => buff.type === 'origin');
  if (origin) return { type: 'origin' };
  const schools = [...new Set(buffs.flatMap(getTechniqueTypes))].filter(
    (school): school is RealTechniqueElement => school !== 'none',
  );
  if (schools.length) return { type: schools.length === 1 ? schools[0] : schools };
  const family = buffs.find((buff) => buff.noneType)?.noneType;
  if (family) return { type: 'none', noneType: family };
  return { type: 'none', noneType: 'Qi' };
}

export function artefactVisualTechnique(
  artefact: ArtefactItem,
  technique: ArtefactTechnique,
  effects = technique.effects,
): Technique {
  return {
    name: artefact.name,
    icon: technique.icon,
    effects: [...effects],
    ...inferredMetadata(effects),
    vfx: technique.vfx ?? artefact.vfx,
  };
}

/** A presentation projection of effects that actually ran, never an executable technique. */
export function buffVisualEffects(effects: readonly BuffEffect[]): TechniqueEffect[] {
  const projected: TechniqueEffect[] = [];
  for (const effect of effects) {
    switch (effect.kind) {
      case 'damage':
        projected.push({
          vfx: effect.vfx,
          condition: effect.condition,
          kind: effect.kind,
          amount: effect.amount,
          hits: effect.hits,
          damageType: effect.damageType,
        });
        break;
      case 'heal':
      case 'damageSelf':
      case 'barrier':
      case 'temporaryHealth':
      case 'restoreDroplets':
        projected.push({
          vfx: effect.vfx,
          condition: effect.condition,
          kind: effect.kind,
          amount: effect.amount,
        });
        break;
      case 'buffTarget':
      case 'consumeTarget':
        projected.push({
          vfx: effect.vfx,
          condition: effect.condition,
          kind: effect.kind,
          buff: effect.buff,
          amount: effect.amount,
        });
        break;
      case 'buffSelf':
        if ('name' in effect.buff)
          projected.push({
            vfx: effect.vfx,
            condition: effect.condition,
            kind: effect.kind,
            buff: effect.buff,
            amount: effect.amount,
          });
        break;
      case 'consumeSelf':
        if (typeof effect.buff !== 'string')
          projected.push({
            vfx: effect.vfx,
            condition: effect.condition,
            kind: effect.kind,
            buff: effect.buff,
            amount: effect.amount,
          });
        break;
      case 'convertSelf':
        projected.push({
          vfx: effect.vfx,
          condition: effect.condition,
          kind: effect.kind,
          source: effect.source,
          target: effect.target,
          amount: effect.amount,
        });
    }
  }
  return projected;
}

export function buffVisualTechnique(
  buff: Buff,
  effects: readonly BuffEffect[],
  source: Pick<CombatEntity, 'stance'>,
): Technique {
  return projectedBuffTechnique(buff, buffVisualEffects(effects), source);
}

export function projectedBuffTechnique(
  buff: Buff,
  projection: TechniqueEffect[],
  source: Pick<CombatEntity, 'stance'>,
): Technique {
  const owner = source.stance.techniques.find((technique) =>
    technique.effects.some((effect) => 'buff' in effect && effect.buff.name === buff.name),
  );
  const inherited = inferredMetadata(projection);
  return {
    name: buff.name,
    vfx:
      buff.vfx ??
      (buff.name === 'Dancing Celestial Hexahedron' ? [celestialHexahedronVfx] : owner?.vfx),
    vfxResources: [
      buff.name,
      ...(buff.buffType ? [buff.buffType] : []),
      ...(buff.flag ? [buff.flag] : []),
    ],
    icon: buff.icon,
    type: buff.type ?? owner?.type ?? inherited.type,
    noneType: buff.noneType ?? owner?.noneType ?? inherited.noneType,
    enhancement: buff.enhancement,
    effects: projection,
  };
}

/** Embedded avatar treatments have no independently rendered attack anchor. */
export function buffVfxEmitter(
  buff: Buff,
  source: Pick<CombatEntity, 'entityType' | 'isPartyMember'>,
): CombatVfxCue['emitter'] {
  const image = getBuffCombatImage(buff);
  if (image?.position === 'shield')
    return {
      kind: 'buff',
      name: buff.name,
      avatar: false,
      instance: buff.allowMultipleInstances ? buff.uniqueId : undefined,
    };
  if (!image)
    return {
      kind: 'buff',
      name: buff.name,
      avatar: false,
      instance: buff.allowMultipleInstances ? buff.uniqueId : undefined,
    };
  if (
    image.animateOnEntity ||
    source.isPartyMember ||
    source.entityType === 'PlayerParty' ||
    source.entityType === 'EnemyParty'
  )
    return undefined;
  if (
    ![
      'companion',
      'guardian',
      'ground',
      'arc',
      'halo',
      'floating',
      'scatter',
      'formation',
    ].includes(image.position)
  )
    return undefined;
  return {
    kind: 'buff',
    name: buff.name,
    instance: buff.allowMultipleInstances ? buff.uniqueId : undefined,
    avatar: image.position === 'companion' || image.position === 'guardian',
  };
}

export function queueEmitterVfx(source: Pick<CombatEntity, 'vfxCues'>, cue: CombatVfxCue) {
  if (!cue.technique.effects.length) return;
  const cues = (source.vfxCues ??= []);
  const index = cues.findIndex(
    (entry) =>
      entry.emitter?.kind === cue.emitter?.kind &&
      entry.emitter?.name === cue.emitter?.name &&
      entry.emitter?.instance === cue.emitter?.instance &&
      entry.technique.name === cue.technique.name,
  );
  const existing = cues[index];
  if (existing) {
    // Repeated autonomous hits share a release. Preserve both beneficial and hostile effects.
    const effects = [...existing.technique.effects];
    for (const effect of cue.technique.effects) {
      if (!effects.some((previous) => visualEffectKey(previous) === visualEffectKey(effect)))
        effects.push(effect);
    }
    cues[index] = {
      ...existing,
      attack: existing.attack || cue.attack,
      technique: {
        ...existing.technique,
        effects,
        vfxResources: [
          ...new Set([
            ...(existing.technique.vfxResources ?? []),
            ...(cue.technique.vfxResources ?? []),
          ]),
        ],
        vfx:
          existing.technique.vfx || cue.technique.vfx
            ? [
                ...new Map(
                  [...(existing.technique.vfx ?? []), ...(cue.technique.vfx ?? [])].map(
                    (definition) => [definition.name, definition],
                  ),
                ).values(),
              ]
            : undefined,
      },
    };
  } else
    cues.push({
      ...cue,
      technique: { ...cue.technique, effects: [...cue.technique.effects] },
    });
}

function visualEffectKey(effect: TechniqueEffect): string {
  const parts: string[] = [effect.kind];
  if (effect.vfx !== undefined) parts.push('vfx:' + effect.vfx.map((vfx) => vfx.name).join(','));
  if (effect.condition?.kind === 'buff')
    parts.push(
      'when:' +
        (typeof effect.condition.buff === 'string'
          ? effect.condition.buff
          : effect.condition.buff.name),
    );
  if ('buff' in effect) parts.push(effect.buff.name);
  if (effect.kind === 'convertSelf') parts.push(effect.source.name, effect.target.name);
  if ('amount' in effect)
    parts.push(String(effect.amount.value), effect.amount.scaling ?? '', effect.amount.eqn ?? '');
  return parts.join('|');
}
