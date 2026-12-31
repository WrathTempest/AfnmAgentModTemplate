import type { Technique } from '../../../types/technique';
import type { CombatVfxCue } from '../../../types/combatVfx';
import type { TechniqueVfx, VfxAction, VfxIdentity } from '../../../types/vfx';
import { createActionChoreography, type ActionChoreography } from './choreographyMotion';
import { resolveTechniqueVfx } from './vfxMapping';
import { assertVfxAction } from '../../../data/vfx/validateVfxAction';

export interface TechniqueVfxSelection {
  definition: TechniqueVfx;
  action: VfxAction;
  choreography: ActionChoreography;
  strength: number;
  share: number;
  support: boolean;
  self?: boolean;
  hideSupportParticle?: boolean;
}
export interface StanceVfxLayer {
  identity: VfxIdentity;
  share: number;
}

/** Presentation sampling never consumes combat randomness. */
export function vfxHash(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}
export function techniqueVfxDefinitions(technique: Technique): readonly TechniqueVfx[] {
  return technique.effects.length
    ? [...new Set(technique.effects.flatMap((effect) => resolveTechniqueVfx(technique, effect)))]
    : resolveTechniqueVfx(technique);
}
export function techniqueThemes(technique: Technique): string[] {
  return techniqueVfxDefinitions(technique).map((definition) => definition.name);
}

/** Visual strength is independent of damage resolution. Definitions supply their scaling. */
export function techniqueVfxStrength(technique: Technique): number {
  let potency = 0;
  for (const effect of technique.effects) {
    if (
      'amount' in effect &&
      ['damage', 'heal', 'barrier', 'temporaryHealth'].includes(effect.kind)
    ) {
      const hits = 'hits' in effect ? Math.max(1, effect.hits?.value ?? 1) : 1;
      potency += Math.abs(effect.amount.value) * Math.sqrt(hits);
    }
  }
  const consumption = technique.effects.filter(
    (effect) => effect.kind === 'consumeSelf' || effect.kind === 'consumeTarget',
  ).length;
  return Math.min(
    1,
    0.18 +
      Math.log2(1 + potency) * 0.19 +
      (technique.dropletCost ?? 0) * 0.07 +
      consumption * 0.1 +
      (technique.stanceRestriction === 'finisher' ? 0.22 : 0) +
      Math.log2(1 + (technique.enhancement ?? 0)) * 0.015,
  );
}

function chooseAction(
  pool: readonly VfxAction[],
  technique: Technique,
  strength: number,
  seed: number,
) {
  const damage = technique.effects.some(
    (effect) => effect.kind === 'damage' || effect.kind === 'damageSelf',
  );
  const leech =
    damage &&
    technique.effects.some((effect) =>
      ['heal', 'barrier', 'temporaryHealth', 'restoreDroplets'].includes(effect.kind),
    );
  const multiple = technique.effects.some(
    (effect) =>
      effect.kind === 'damage' && ((effect.hits?.value ?? 1) > 1 || Boolean(effect.hits?.scaling)),
  );
  const purpose = !damage ? 'control' : leech ? 'leech' : multiple ? 'multiple' : 'damage';
  const preferred = pool.filter((action) => action.purpose === purpose);
  const general = pool.filter((action) => action.purpose === undefined);
  const candidates = preferred.length ? preferred : general.length ? general : pool;
  const weights = candidates.map(
    (action, index) =>
      Math.max(0, action.weight ?? 1) /
      (0.08 +
        Math.abs((action.strength ?? index / Math.max(1, candidates.length - 1)) - strength) ** 2),
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let remaining = (seed / 4294967296) * total;
  for (const [index, action] of candidates.entries()) {
    remaining -= weights[index] ?? 0;
    if (remaining <= 0 && (weights[index] ?? 0) > 0) return action;
  }
  return candidates.at(-1);
}

const cueSelections = new WeakMap<CombatVfxCue, readonly TechniqueVfxSelection[]>();

export function selectTechniqueVfx(cue: CombatVfxCue): readonly TechniqueVfxSelection[] {
  const cached = cueSelections.get(cue);
  if (cached) return cached;
  const { technique } = cue;
  if (!technique.effects.length && !cue.attack) return [];
  const buffSupport =
    cue.emitter?.kind === 'buff' ||
    technique.vfxResources?.includes(technique.name) ||
    technique.effects.some((effect) => effect.kind === 'buffSelf' || effect.kind === 'convertSelf');
  const strength = techniqueVfxStrength(technique);
  const groups = new Map<TechniqueVfx, Set<'attack' | 'support' | 'self'>>();
  const add = (definition: TechniqueVfx, support: boolean, self = false) => {
    const channels = groups.get(definition) ?? new Set<'attack' | 'support' | 'self'>();
    channels.add(self ? 'self' : support ? 'support' : 'attack');
    groups.set(definition, channels);
  };
  for (const effect of technique.effects) {
    // A gained object, stack change or conversion is its own visible state change.
    // Actual autonomous damage/restoration still arrives as a separate executed cue.
    if (
      [
        'buffSelf',
        'consumeSelf',
        'convertSelf',
        'mergeSelf',
        'modifyBuffGroup',
        'trigger',
      ].includes(effect.kind) &&
      effect.vfx === undefined
    )
      continue;
    const support = ['damage', 'damageSelf', 'buffTarget', 'consumeTarget'].includes(effect.kind)
      ? false
      : [
            'heal',
            'barrier',
            'temporaryHealth',
            'restoreDroplets',
            'buffSelf',
            'consumeSelf',
            'convertSelf',
            'mergeSelf',
            'cleanseToxicity',
            'repair',
          ].includes(effect.kind)
        ? true
        : !cue.attack;
    for (const definition of resolveTechniqueVfx(technique, effect))
      add(definition, support, effect.kind === 'damageSelf');
  }
  if (!technique.effects.length)
    for (const definition of resolveTechniqueVfx(technique)) add(definition, !cue.attack);
  const shares = new Map<boolean, number>();
  for (const channels of groups.values())
    for (const channel of channels) {
      const support = channel === 'support';
      shares.set(support, (shares.get(support) ?? 0) + 1);
    }
  const selections = [...groups].flatMap(([definition, channels]): TechniqueVfxSelection[] => {
    const seed = vfxHash(`${technique.name}:${definition.name}`);
    return [...channels].flatMap((channel): TechniqueVfxSelection[] => {
      const support = channel === 'support';
      const self = channel === 'self';
      const action = chooseAction(
        support ? definition.support : definition.attack,
        technique,
        strength,
        seed,
      );
      if (action) assertVfxAction(action, support || self ? 'self' : 'other');
      const choreography = action ? createActionChoreography(action, strength, seed) : undefined;
      if (choreography?.sequence?.repeatHits && !support) {
        const damage = technique.effects.flatMap((effect, index) =>
          effect.kind === 'damage' && resolveTechniqueVfx(technique, effect).includes(definition)
            ? [index]
            : [],
        );
        choreography.contacts = damage.map(
          (_, index) => choreography.charge + choreography.travel + index * 0.2,
        );
        const lethalIndex = cue.lethalEffect === undefined ? -1 : damage.indexOf(cue.lethalEffect);
        choreography.lethalContact = choreography.contacts[lethalIndex];
        choreography.duration = Math.max(
          choreography.duration,
          (choreography.contacts.at(-1) ?? 0) + (choreography.punch ? 0.46 : 0.38),
        );
      }
      return action && choreography
        ? [
            {
              definition,
              action,
              strength,
              share: 1 / Math.max(1, shares.get(support) ?? 1),
              choreography,
              support,
              self,
              hideSupportParticle: support && buffSupport && !cue.outcome,
            },
          ]
        : [];
    });
  });
  // The first release supplies attack contact timing and hit audio to the presentation queue.
  selections.sort((a, b) => Number(a.support) - Number(b.support));
  // One immutable release is consumed by its lifetime, every stack's sound,
  // and its drawing. Resolve its choreography once for all of those consumers.
  cueSelections.set(cue, selections);
  return selections;
}

export function stanceIdentities(
  { type, noneType }: Technique,
  definitions: readonly TechniqueVfx[],
): VfxIdentity[] {
  const identities = definitions.flatMap((definition) => definition.identity ?? []);
  // A specialised release can omit stance art. Resolve only the school in that
  // case, preserving explicit empty VFX lists and custom identities.
  if (identities.length || !definitions.length) return identities;
  return resolveTechniqueVfx({ type, noneType, effects: [] }).flatMap(
    (definition) => definition.identity ?? [],
  );
}

export function stanceVfxLayers(techniques: readonly Technique[]): StanceVfxLayer[] {
  const counts = new Map<string, StanceVfxLayer>();
  for (const technique of techniques) {
    const identities = stanceIdentities(technique, techniqueVfxDefinitions(technique));
    for (const identity of identities) {
      const entry = counts.get(identity.name) ?? { identity, share: 0 };
      entry.share += 1 / identities.length / techniques.length;
      counts.set(identity.name, entry);
    }
  }
  return [...counts.values()].sort((a, b) => b.share - a.share);
}
