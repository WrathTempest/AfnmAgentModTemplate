import { sunVfx } from '../data/vfx/techniques/sun';
import { moonVfx } from '../data/vfx/techniques/moon';
import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { artefacts } from '../data/items/artefacts/artefacts';
import type { Buff } from '../types/buff';
import type { CombatVfxCue } from '../types/combatVfx';
import type { ArtefactTechnique } from '../types/item';
import {
  artefactVisualTechnique,
  buffVisualTechnique,
  buffVfxEmitter,
  queueEmitterVfx,
} from './presentationVfx';
import { shadowVfx } from '../data/vfx/techniques/shadow';
import { selectTechniqueVfx, techniqueThemes } from '../screens/combat/vfx/techniqueVfx';

const resource = (name: string, type: Buff['type']): Buff => ({
  name,
  type,
  icon: '',
  canStack: true,
  stacks: 1,
  stats: undefined,
});
describe('autonomous combat presentation', () => {
  it.each(['Player', 'PlayerParty', 'EnemyParty'] as const)(
    'keeps a shield release separate from its %s owner avatar',
    (entityType) => {
      const shield: Buff = {
        ...resource('Shield', 'none'),
        combatImage: { image: 'shield.png', position: 'shield' },
      };
      expect(buffVfxEmitter(shield, { entityType })).toEqual({
        kind: 'buff',
        name: 'Shield',
        avatar: false,
      });
    },
  );

  it('uses a standalone summon anchor when one exists and the actor for embedded or party effects', () => {
    const buff: Buff = {
      ...resource('Guardian', 'cloud'),
      combatImage: { image: '', position: 'companion', scale: 1 },
    };
    expect(buffVfxEmitter(buff, { entityType: 'Player' })).toEqual({
      kind: 'buff',
      name: 'Guardian',
      avatar: true,
    });
    expect(buffVfxEmitter(buff, { entityType: 'PlayerParty' })).toBeUndefined();
    expect(
      buffVfxEmitter(
        { ...buff, combatImage: { image: '', position: 'overlay' } },
        { entityType: 'Player' },
      ),
    ).toBeUndefined();
  });
  it('retains a summon resource and originating neutral family', () => {
    const thunder: Buff = resource('Thunder', 'cloud');
    const visual = buffVisualTechnique(
      thunder,
      [{ kind: 'damage', amount: { value: 0.7, stat: 'power' } }],
      { stance: { name: '', techniques: [] } },
    );
    expect(techniqueThemes(visual)).toEqual(['thunder']);
    const corruption: Buff = {
      ...resource('Corrosion', 'none'),
      noneType: 'Shadow',
    };
    expect(
      techniqueThemes(
        buffVisualTechnique(corruption, [{ kind: 'damage', amount: { value: 1, stat: 'power' } }], {
          stance: { name: '', techniques: [] },
        }),
      ),
    ).toEqual(['shadow']);
  });
  it('preserves individual effect overrides on autonomous buff and artefact releases', () => {
    const effects = [
      { kind: 'damage', amount: { value: 1, stat: 'power' }, vfx: [shadowVfx] },
      { kind: 'heal', amount: { value: 1, stat: 'power' } },
    ] satisfies ArtefactTechnique['effects'];
    const item = { ...artefacts[0], vfx: [sunVfx] };
    const visual = artefactVisualTechnique(item, { icon: '', effects });
    expect(
      selectTechniqueVfx({ technique: visual, attack: true }).map((s) => s.definition.name),
    ).toEqual(['shadow', 'sun']);
    const buff = {
      ...resource('An exceptional emitter', 'celestial'),
      vfx: [sunVfx],
    };
    const autonomous = buffVisualTechnique(buff, effects, {
      stance: { name: '', techniques: [] },
    });
    expect(
      selectTechniqueVfx({ technique: autonomous, attack: true }).map((s) => s.definition.name),
    ).toEqual(['shadow', 'sun']);
  });
  it('keeps the resource conditions of repeated autonomous effects after merging', () => {
    const source: { vfxCues?: CombatVfxCue[] } = {};
    const emitter = resource('Alternating Orbit', 'celestial');
    for (const name of ['Sunlight', 'Moonlight']) {
      const visual = buffVisualTechnique(
        emitter,
        [
          {
            kind: 'damage',
            amount: { value: 1, stat: 'power' },
            condition: {
              kind: 'buff',
              buff: resource(name, 'celestial'),
              count: 1,
              mode: 'more',
            },
          },
        ],
        { stance: { name: '', techniques: [] } },
      );
      queueEmitterVfx(source, {
        technique: visual,
        attack: true,
        emitter: { kind: 'buff', name: emitter.name },
      });
    }
    const cue = source.vfxCues?.[0];
    if (!cue) throw Error('Missing visual cue');
    expect(cue.technique.effects).toHaveLength(2);
    expect(techniqueThemes(cue.technique)).toEqual(['sun', 'moon']);
  });
  it('uses an executed artefact condition to distinguish Sun from Moon', () => {
    const item = artefacts.find((item) => item.name === 'Duality Sphere');
    if (!item) throw Error('Missing test artefact');
    const technique = item.techniques[0];
    expect(technique).toBeDefined();
    expect(
      techniqueThemes(
        artefactVisualTechnique(
          item,
          technique,
          technique.effects.filter((effect) => effect.kind === 'damage'),
        ),
      ),
    ).toEqual(['sun']);
    expect(
      techniqueThemes(
        artefactVisualTechnique(
          item,
          technique,
          technique.effects.filter((effect) => effect.kind === 'barrier'),
        ),
      ),
    ).toEqual(['moon']);
  });
  it('covers every registered artefact action with an appropriate hostile or beneficial path', () => {
    for (const item of artefacts)
      for (const technique of item.techniques) {
        const visual = artefactVisualTechnique(item, technique);
        const selections = selectTechniqueVfx({
          technique: visual,
          attack: technique.effects.some((effect) => effect.kind === 'damage'),
        });
        if (
          visual.effects.some((effect) =>
            [
              'damage',
              'damageSelf',
              'heal',
              'barrier',
              'temporaryHealth',
              'restoreDroplets',
              'buffTarget',
              'consumeTarget',
            ].includes(effect.kind),
          )
        ) {
          expect(selections.length, item.name).toBeGreaterThan(0);
          expect(techniqueThemes(visual), item.name).not.toContain('native');
        } else if (
          visual.effects.every(
            (effect) =>
              [
                'buffSelf',
                'consumeSelf',
                'convertSelf',
                'mergeSelf',
                'modifyBuffGroup',
                'trigger',
              ].includes(effect.kind) && effect.vfx === undefined,
          )
        )
          expect(selections, item.name).toEqual([]);
      }
    if (process.env.AUDIT_COMBAT_VFX)
      writeFileSync(
        'tmp/artefact-vfx-audit.json',
        JSON.stringify(
          artefacts.flatMap((item) =>
            item.techniques.map((technique) => {
              const visual = artefactVisualTechnique(item, technique);
              return {
                name: item.name,
                type: visual.type,
                family: visual.noneType,
                themes: techniqueThemes(visual),
              };
            }),
          ),
          null,
          2,
        ),
      );
  });
  it('merges repeated emitter releases without mutating a previous combat snapshot', () => {
    const cue: CombatVfxCue = {
      technique: {
        name: 'Repair Swarm',
        icon: '',
        type: 'none',
        noneType: 'Immortal Fang',
        effects: [{ kind: 'heal', amount: { value: 1, stat: 'power' } }],
      },
      attack: false,
      emitter: { kind: 'buff', name: 'Repair Swarm' },
    };
    const previous = { vfxCues: [cue] };
    const current = { vfxCues: [...previous.vfxCues] };
    queueEmitterVfx(current, {
      ...cue,
      attack: true,
      technique: {
        ...cue.technique,
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      },
    });
    expect(previous.vfxCues[0].attack).toBe(false);
    expect(previous.vfxCues[0].technique.effects).toHaveLength(1);
    expect(current.vfxCues).toHaveLength(1);
    expect(current.vfxCues[0].attack).toBe(true);
    expect(current.vfxCues[0].technique.effects).toHaveLength(2);
  });
  it('keeps different resources from repeated releases of the same emitter', () => {
    const source: { vfxCues?: CombatVfxCue[] } = {};
    for (const [name, vfx] of [
      ['Sunlight', sunVfx],
      ['Moonlight', moonVfx],
    ] satisfies [string, typeof sunVfx][])
      queueEmitterVfx(source, {
        attack: false,
        emitter: { kind: 'buff', name: 'Orbit' },
        technique: {
          name: 'Orbit',
          vfx: [vfx],
          icon: '',
          type: 'celestial',
          effects: [
            {
              kind: 'buffSelf',
              buff: resource(name, 'celestial'),
              amount: { value: 1, stat: undefined },
            },
          ],
        },
      });
    const cue = source.vfxCues?.[0];
    if (!cue) throw Error('Missing visual cue');
    expect(techniqueThemes(cue.technique)).toEqual(['sun', 'moon']);
  });
});
