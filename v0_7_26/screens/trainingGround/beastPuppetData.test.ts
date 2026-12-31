import { describe, expect, it } from 'vitest';
import type { EnemyEntity } from '../../types/entity';
import { realms } from '../../types/realm';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { beastPuppetTypes, createBeastPuppet, isBeastPuppetUnlocked } from './beastPuppetData';

const beast: EnemyEntity = {
  name: 'Test Beast',
  image: 'beast.png',
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [
    {
      name: 'attack',
      techniques: [
        {
          name: 'Claw',
          icon: 'claw.png',
          type: 'none',
          effects: [
            { kind: 'damage', amount: { value: 2, stat: 'power' } },
            {
              kind: 'buffSelf',
              amount: { value: 1, stat: undefined },
              buff: {
                name: 'Fury',
                icon: 'fury.png',
                canStack: true,
                stacks: 1,
                stats: { power: { value: 0.1, stat: 'power', scaling: 'stacks' } },
              },
            },
          ],
        },
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'attack' }],
  rotationOverrides: [],
  drops: [],
  statMultipliers: { hp: 1.5, power: 2 },
};

describe('createBeastPuppet', () => {
  it('offers four distinct encounters per realm without excluded field beasts', () => {
    expect(beastPuppetTypes).toHaveLength(24);
    expect(new Set(beastPuppetTypes.map((puppet) => puppet.name)).size).toBe(
      beastPuppetTypes.length,
    );
    for (const realm of [
      'bodyForging',
      'meridianOpening',
      'qiCondensation',
      'coreFormation',
      'pillarCreation',
      'lifeFlourishing',
    ]) {
      expect(beastPuppetTypes.filter((puppet) => puppet.baseRealm === realm)).toHaveLength(4);
    }
    for (const excluded of ['Niaoster', 'Feicuiman', 'Lingzhu Lord']) {
      expect(beastPuppetTypes.some((puppet) => puppet.name === excluded)).toBe(false);
    }
    expect(
      beastPuppetTypes
        .filter((puppet) => puppet.baseRealm === 'lifeFlourishing')
        .map((puppet) => puppet.name),
    ).toEqual(['Breachmaw Wyrm', 'Feng Hao', 'Huiren', 'The Unfinished']);
  });

  it('unlocks from real victories against a beast or its encounter variants', () => {
    const puppet = beastPuppetTypes.find((entry) => entry.name === 'Hanyan Gu Yuan');
    expect(puppet).toBeDefined();
    if (!puppet) return;

    expect(isBeastPuppetUnlocked(puppet, {})).toBe(false);
    expect(isBeastPuppetUnlocked(puppet, { 'killHanyan Gu Yuan Alpha': 1 })).toBe(true);
    expect(isBeastPuppetUnlocked(puppet, { 'killTwisted Hanyan Gu Yuan Alpha+': 1 })).toBe(true);
  });

  it('scales stats, damage and buff strength while preserving stack counts and the source beast', () => {
    const puppet = createBeastPuppet(beast, 3, 'bodyForging', 'Early');
    const [damage, buffEffect] = puppet.stances[0].techniques[0].effects;

    expect(puppet.statMultipliers).toEqual({ hp: 2.25, power: 3 });
    expect(damage.kind === 'damage' && damage.amount.value).toBe(3);
    expect(buffEffect.kind === 'buffSelf' && buffEffect.amount.value).toBe(1);
    expect(buffEffect.kind === 'buffSelf' && buffEffect.buff.stats?.power?.value).toBeCloseTo(0.15);
    expect(beast.stances[0].techniques[0].effects[0]).toMatchObject({
      amount: { value: 2 },
    });
  });

  it('raises realm, progress and technique slots to the player without downscaling', () => {
    const shizhe = beastPuppetTypes.find((entry) => entry.name === 'Shizhe Colossus');
    expect(shizhe).toBeDefined();
    if (!shizhe) return;

    const higherRealm = shizhe.createPuppet(1, 'qiCondensation', 'Middle');
    expect(higherRealm.realm).toBe('qiCondensation');
    expect(higherRealm.realmProgress).toBe('Middle');
    expect(higherRealm.stances[0].techniques).toHaveLength(5);
    expect(higherRealm.stances[1].techniques.map((technique) => technique.name)).toEqual([
      'Flashing Mandible',
      'Flashing Mandible',
      'Flashing Mandible',
      'Qi Cascade',
      'Qi Cascade',
    ]);

    const laterProgress = shizhe.createPuppet(1, 'bodyForging', 'Late');
    expect(laterProgress.realmProgress).toBe('Late');

    const strongerBeast: EnemyEntity = {
      ...beast,
      realm: 'qiCondensation',
      realmProgress: 'Late',
    };
    const unchangedRealm = createBeastPuppet(strongerBeast, 1, 'bodyForging', 'Early');
    expect(unchangedRealm.realm).toBe('qiCondensation');
    expect(unchangedRealm.realmProgress).toBe('Late');
  });

  it('extends the Swarmhost summon stance with a recovery action before its final summon', () => {
    const swarmhost = beastPuppetTypes.find((entry) => entry.name === 'Jurenzai Swarmhost');
    expect(swarmhost).toBeDefined();
    if (!swarmhost) return;

    const puppet = swarmhost.createPuppet(1, 'meridianOpening', 'Late');
    expect(puppet.stances[0].techniques.map((technique) => technique.name)).toEqual([
      'Release Swarmling',
      'Release Swarmling',
      'Gather strength',
      'Release Swarmling',
    ]);
  });

  it('alternates Blossom Ancestor defenses and consumes Rot only once per round', () => {
    const blossom = beastPuppetTypes.find((entry) => entry.name === 'Blossom Ancestor');
    expect(blossom).toBeDefined();
    if (!blossom) return;

    const puppet = blossom.createPuppet(1, 'qiCondensation', 'Early');
    expect(puppet.stances[0].techniques.map((technique) => technique.name)).toEqual([
      'Razor Rose',
      'Iron Rose',
      'Razor Rose',
      'Iron Rose',
      'Razor Rose',
    ]);
    expect(puppet.stances[1].techniques.map((technique) => technique.name)).toEqual([
      'Life from Decay',
      'Thorn Shot',
      'Thorn Shot',
      'Thorn Shot',
      'Thorn Shot',
    ]);
  });

  it('upscales later phases to the same realm variant', () => {
    const fengHao = beastPuppetTypes.find((entry) => entry.name === 'Feng Hao');
    expect(fengHao).toBeDefined();
    if (!fengHao) return;
    const puppet = fengHao.createPuppet(2, 'worldShaping', 'Late');

    expect(puppet.phases?.[0].realm).toBe('worldShaping');
    expect(puppet.phases?.[0].realmProgress).toBe('Late');
    expect(puppet.phases?.[0].stances[0].techniques).toHaveLength(9);
  });

  it('has complete stances for every higher realm of each beast and phase', () => {
    for (const puppetType of beastPuppetTypes) {
      if (!puppetType.baseRealm) throw new Error(`Missing base realm: ${puppetType.name}`);
      for (const realm of realms.slice(realms.indexOf(puppetType.baseRealm) + 1)) {
        const puppet = puppetType.createPuppet(1, realm, 'Late');
        const phases = [puppet, ...(puppet.phases ?? [])];
        for (const phase of phases) {
          for (const stance of phase.stances) {
            expect(stance.techniques, `${puppetType.name}/${realm}/${stance.name}`).toHaveLength(
              getTechniqueSlots(realm),
            );
          }
        }
      }
    }
  });
});
