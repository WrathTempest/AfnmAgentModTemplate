import { describe, expect, it } from 'vitest';
import { techniques, techniqueMap } from '../../../data/techniques/techniques';
import { meteor } from '../../../data/techniques/celestial/celestial';
import { guardianStar } from '../../../data/techniques/celestial/3/guardianStar';
import { forgeDancingSword } from '../../../data/techniques/weapon/1/forgeDancingSword';
import {
  buffVisualTechnique,
  buffVfxEmitter,
  queueEmitterVfx,
} from '../../../combat/presentationVfx';
import type { CombatVfxCue } from '../../../types/combatVfx';
import { presentationPriority } from './presentationPriority';
import { selectTechniqueVfx } from './techniqueVfx';
import { resolveTechniqueVfx } from './vfxMapping';
import { blackCovenant } from '../../../data/techniques/none/shadow/6/blackCovenant';
import { blackCovenantSprite } from '../../../data/vfx/sprites/woundShadow';

describe('authored VFX retention and source identity', () => {
  it('plays Black Covenant activation when its charges are granted', () => {
    const selections = selectTechniqueVfx({ technique: blackCovenant, attack: false });
    expect(selections).toHaveLength(1);
    expect(selections[0].support).toBe(true);
    expect(selections[0].action.impact).toBe(blackCovenantSprite);
  });

  it('promotes every paid droplet choice and every attacking finisher without inventing resource cutoffs', () => {
    for (const technique of techniques) {
      if (
        (technique.dropletCost ?? 0) > 0 ||
        (technique.stanceRestriction === 'finisher' &&
          technique.effects.some((effect) => effect.kind === 'damage'))
      )
        expect(
          presentationPriority(technique, selectTechniqueVfx({ technique, attack: true })),
          technique.name,
        ).toBeLessThanOrEqual(1);
    }
    for (const name of ['Magnetic Alignment', 'Forge Unstable Guardian', 'Immortal Body'])
      expect(techniqueMap[name].vfxPriority, name).toBe('featured');
    for (const technique of techniques.filter((entry) => entry.vfxPriority === 'featured'))
      expect(presentationPriority(technique, []), technique.name).toBeLessThanOrEqual(1);
  });

  it('keeps paid summon activation quiet and its ordinary later attack routine', () => {
    expect(selectTechniqueVfx({ technique: forgeDancingSword, attack: false })).toEqual([]);
    const effect = guardianStar.effects.find((entry) => entry.kind === 'buffSelf');
    if (effect?.kind !== 'buffSelf') throw new Error('Missing star');
    const star = effect.buff;
    const technique = buffVisualTechnique(
      star,
      [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      { stance: { name: '', techniques: [guardianStar] } },
    );
    const selections = selectTechniqueVfx({ technique, attack: true });
    expect(selections.length).toBeGreaterThan(0);
    expect(selections.every((selection) => selection.action.delivery === 'beam')).toBe(true);
    expect(presentationPriority(technique, selections)).toBe(2);
  });

  it('keeps each actual meteor instance independent and protects its later impact', () => {
    const source: { vfxCues?: CombatVfxCue[] } = {};
    for (const uniqueId of ['meteor-a', 'meteor-b']) {
      const buff = { ...meteor, uniqueId };
      const technique = buffVisualTechnique(
        buff,
        [{ kind: 'damage', amount: { value: 3, stat: 'power' } }],
        { stance: { name: '', techniques: [] } },
      );
      queueEmitterVfx(source, {
        technique,
        attack: true,
        emitter: buffVfxEmitter(buff, { entityType: 'Player' }),
      });
    }
    expect(source.vfxCues).toHaveLength(2);
    expect(source.vfxCues?.map((cue) => cue.emitter?.instance)).toEqual(['meteor-a', 'meteor-b']);
    for (const cue of source.vfxCues ?? [])
      expect(presentationPriority(cue.technique, selectTechniqueVfx(cue))).toBe(0);
    const call = techniqueMap['Call Meteor'];
    expect(selectTechniqueVfx({ technique: call, attack: false })).toEqual([]);
  });

  it('uses the pre-conversion celestial polarity and separate fungal and flower vocabularies', () => {
    for (const [name, family] of [
      ['Searing Lance', 'sun'],
      ['Moon Strike', 'moon'],
    ]) {
      const technique = techniqueMap[name];
      const damage = technique.effects.find((effect) => effect.kind === 'damage');
      expect(
        resolveTechniqueVfx(technique, damage).map((definition) => definition.name),
        name,
      ).toEqual([family]);
    }
    const base = {
      name: 'Unrelated name',
      icon: '',
      type: 'blossom',
      effects: [],
    } satisfies Pick<CombatVfxCue['technique'], 'name' | 'icon' | 'type' | 'effects'>;
    const damage = {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
    } as const;
    expect(
      resolveTechniqueVfx({ ...base, effects: [damage], vfxResources: ['Fungal'] }, damage).map(
        (definition) => definition.name,
      ),
    ).toEqual(['fungal']);
    expect(
      resolveTechniqueVfx(
        { ...base, effects: [damage], vfxResources: ['Razor Blossom'] },
        damage,
      ).map((definition) => definition.name),
    ).toEqual(['razor']);
  });
});
