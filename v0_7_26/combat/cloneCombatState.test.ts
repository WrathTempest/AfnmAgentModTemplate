/**
 * Regression tests for the in-place mutation optimisations in the combat hot path.
 *
 * The invariants these tests defend:
 *   1. cloneCombatState produces a state-private clone whose mutations don't bleed
 *      back to the original (so Redux/React state stays intact).
 *   2. clearAnimations mutates in place on the cloned state and still gives every
 *      animations-bearing slot (entity, buff combatImage, artefact, party member)
 *      a fresh empty array.
 *   3. mutateCombatEntity, after dropping its combatImage spread, still allows
 *      recipes to mutate stats and buffs without corrupting the prior state, and
 *      buff.combatImage.animations remains writable via the cloned-buff path.
 *   4. Pushing onto entity.animations via .push() (replacing the old
 *      `animations = [...animations, x]` pattern) does not leak across clones.
 */

import { describe, it, expect } from 'vitest';
import { cloneCombatState } from './cloneCombatState';
import { clearAnimations } from './utils';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import type { CombatEntity, CombatArtefact } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import type { Buff } from '../types/buff';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { CombatVfxCue } from '../types/combatVfx';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeBuff = (name: string, withCombatImage: boolean): Buff =>
  ({
    name,
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    combatImage: withCombatImage
      ? { image: 'b.png', position: 'companion', scale: 1, animations: ['bump'] }
      : undefined,
  }) as unknown as Buff;

const makeArtefact = (name: string): CombatArtefact =>
  ({
    kind: 'artefact',
    name,
    icon: '',
    rarity: 'mundane',
    realm: 'mundane',
    techniques: [],
    animations: ['bump'],
  }) as unknown as CombatArtefact;

const makeEntity = (opts: {
  withBuffs?: boolean;
  withArtefacts?: boolean;
  withParty?: boolean;
}): CombatEntity => {
  const buffs = opts.withBuffs ? [makeBuff('WithImage', true), makeBuff('NoImage', false)] : [];
  const artefacts = opts.withArtefacts ? [makeArtefact('A1'), makeArtefact('A2')] : [];
  const party = opts.withParty
    ? [
        {
          entityType: 'PlayerParty',
          image: '',
          realm: 'mundane',
          realmProgress: 'Early',
          stats: { ...zeroStats(), hp: 100, maxhp: 100 },
          stance: { name: 'p', techniques: [] },
          stanceRotationIndex: 0,
          stanceRotation: [],
          usedOverrides: [],
          usedPills: [],
          buffs: [],
          artefacts: [],
          messages: [],
          animations: ['bump'],
        } as unknown as CombatEntity,
      ]
    : undefined;

  return {
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100, maxhp: 100, power: 10 },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts,
    messages: [],
    animations: ['bump', 'attack'],
    party,
  } as unknown as CombatEntity;
};

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    playerState: player,
    enemyState: enemy,
    enemies: [],
    foughtEnemies: [],
    loot: [],
    kills: [],
    combatLog: [],
    lootBurstQueue: [],
    precalculatedLoot: [],
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    playerEffectTracking: {},
    enemyEffectTracking: {},
    gameFlags: {},
    roundNum: 0,
    consumedPills: 0,
    qi: 0,
    inventoryItems: [],
    lootBurstTriggered: false,
    currentPhase: 0,
    phaseTransitioning: false,
    allPhases: [],
    permanentStatChanges: {},
  }) as unknown as CurrentCombatState;

describe('cloneCombatState immutability', () => {
  it('isolates and clears technique VFX cues for combatants and party members', () => {
    const player = makeEntity({ withParty: true });
    const enemy = makeEntity({});
    const cue: CombatVfxCue = {
      technique: { name: 'Test palm', icon: '', type: 'fist', effects: [] },
      attack: true,
    };
    player.vfxCues = [cue];
    enemy.vfxCues = [cue];
    const member = player.party?.[0];
    if (!member) throw new Error('Expected party fixture');
    member.vfxCues = [cue];
    const original = makeState(player, enemy);
    const cloned = cloneCombatState(original);
    cloned.playerState?.vfxCues?.push(cue);
    expect(player.vfxCues).toHaveLength(1);
    expect(cloned.playerState?.vfxCues).toHaveLength(2);
    clearAnimations(cloned);
    expect(cloned.playerState?.vfxCues).toBeUndefined();
    expect(cloned.enemyState?.vfxCues).toBeUndefined();
    expect(cloned.playerState?.party?.[0]?.vfxCues).toBeUndefined();
    expect(member.vfxCues).toHaveLength(1);
  });
  it('cloned entity has its own animations array (push does not leak)', () => {
    const original = makeState(makeEntity({}), makeEntity({}));
    const cloned = cloneCombatState(original);

    cloned.playerState!.animations.push('hurt');

    expect(original.playerState!.animations).toEqual(['bump', 'attack']);
    expect(cloned.playerState!.animations).toEqual(['bump', 'attack', 'hurt']);
  });

  it('cloned entity has its own buff combatImage (assigning animations does not leak)', () => {
    const original = makeState(makeEntity({ withBuffs: true }), makeEntity({ withBuffs: true }));
    const cloned = cloneCombatState(original);

    // Replacement assignment (matches the in-place pattern used in clearAnimations
    // and executeBuff line 210)
    cloned.playerState!.buffs[0].combatImage!.animations = ['debuff'];

    expect(original.playerState!.buffs[0].combatImage!.animations).toEqual(['bump']);
    expect(cloned.playerState!.buffs[0].combatImage!.animations).toEqual(['debuff']);
  });

  it('cloned artefact has its own animations array', () => {
    const original = makeState(
      makeEntity({ withArtefacts: true }),
      makeEntity({ withArtefacts: true }),
    );
    const cloned = cloneCombatState(original);

    cloned.playerState!.artefacts[0].animations.push('attack');

    expect(original.playerState!.artefacts[0].animations).toEqual(['bump']);
    expect(cloned.playerState!.artefacts[0].animations).toEqual(['bump', 'attack']);
  });

  it('cloned party member has its own animations array', () => {
    const original = makeState(makeEntity({ withParty: true }), makeEntity({ withParty: true }));
    const cloned = cloneCombatState(original);

    cloned.playerState!.party![0].animations.push('hurt');

    expect(original.playerState!.party![0].animations).toEqual(['bump']);
    expect(cloned.playerState!.party![0].animations).toEqual(['bump', 'hurt']);
  });
});

describe('clearAnimations resets every animations slot in place', () => {
  it('resets entity animations on both sides', () => {
    const state = cloneCombatState(makeState(makeEntity({}), makeEntity({})));
    clearAnimations(state);
    expect(state.playerState!.animations).toEqual([]);
    expect(state.enemyState!.animations).toEqual([]);
  });

  it('resets buff combatImage animations and leaves buffs without combatImage alone', () => {
    const state = cloneCombatState(
      makeState(makeEntity({ withBuffs: true }), makeEntity({ withBuffs: true })),
    );
    clearAnimations(state);

    // First buff has combatImage: its animations get cleared
    expect(state.playerState!.buffs[0].combatImage!.animations).toEqual([]);
    // Second buff has no combatImage: untouched (no crash)
    expect(state.playerState!.buffs[1].combatImage).toBeUndefined();
  });

  it('resets artefact animations on both sides', () => {
    const state = cloneCombatState(
      makeState(makeEntity({ withArtefacts: true }), makeEntity({ withArtefacts: true })),
    );
    clearAnimations(state);
    expect(state.playerState!.artefacts[0].animations).toEqual([]);
    expect(state.playerState!.artefacts[1].animations).toEqual([]);
    expect(state.enemyState!.artefacts[0].animations).toEqual([]);
  });

  it('resets party member animations and is safe when no party exists', () => {
    const withParty = cloneCombatState(makeState(makeEntity({ withParty: true }), makeEntity({})));
    clearAnimations(withParty);
    expect(withParty.playerState!.party![0].animations).toEqual([]);
    expect(withParty.enemyState!.party).toBeUndefined();
  });

  it('mutates in place: state.playerState reference is unchanged', () => {
    const state = cloneCombatState(makeState(makeEntity({}), makeEntity({})));
    const playerRef = state.playerState;
    const enemyRef = state.enemyState;
    const buffsRef = state.playerState!.buffs;

    clearAnimations(state);

    expect(state.playerState).toBe(playerRef);
    expect(state.enemyState).toBe(enemyRef);
    expect(state.playerState!.buffs).toBe(buffsRef);
  });

  it('clearAnimations on a cloned state does not bleed back to the source', () => {
    const original = makeState(
      makeEntity({ withBuffs: true, withArtefacts: true, withParty: true }),
      makeEntity({ withBuffs: true }),
    );
    const cloned = cloneCombatState(original);

    clearAnimations(cloned);

    // Source state still holds its original animations
    expect(original.playerState!.animations).toEqual(['bump', 'attack']);
    expect(original.playerState!.buffs[0].combatImage!.animations).toEqual(['bump']);
    expect(original.playerState!.artefacts[0].animations).toEqual(['bump']);
    expect(original.playerState!.party![0].animations).toEqual(['bump']);
  });
});

describe('mutateCombatEntity after dropping combatImage spread', () => {
  it('recipe can mutate stats and the change is reflected on the entity', () => {
    const state = cloneCombatState(makeState(makeEntity({}), makeEntity({})));
    mutateCombatEntity(state.playerState!, (e) => {
      e.stats.hp = 42;
      e.stats.power = 99;
    });
    expect(state.playerState!.stats.hp).toBe(42);
    expect(state.playerState!.stats.power).toBe(99);
  });

  it('recipe can push to buffs without crashing', () => {
    const state = cloneCombatState(makeState(makeEntity({}), makeEntity({})));
    mutateCombatEntity(state.playerState!, (e) => {
      e.buffs.push(makeBuff('Added', false));
    });
    expect(state.playerState!.buffs.find((b) => b.name === 'Added')).toBeDefined();
  });

  it('buff.combatImage.animations remains mutable via cloned buffs', () => {
    const state = cloneCombatState(
      makeState(makeEntity({ withBuffs: true }), makeEntity({ withBuffs: true })),
    );
    // mutateCombatEntity creates new buff objects but reuses combatImage references
    // (the spread was dropped). The cloneCombatState clone gave us a state-private
    // combatImage already, so mutation through it is safe within the step.
    mutateCombatEntity(state.playerState!, (e) => {
      if (e.buffs[0].combatImage) {
        e.buffs[0].combatImage.animations = ['debuff'];
      }
    });
    expect(state.playerState!.buffs[0].combatImage!.animations).toEqual(['debuff']);
  });

  it('repeated mutateCombatEntity calls do not corrupt previous state', () => {
    const original = makeState(makeEntity({ withBuffs: true }), makeEntity({ withBuffs: true }));
    const state = cloneCombatState(original);

    mutateCombatEntity(state.playerState!, (e) => {
      e.stats.hp = 50;
    });
    mutateCombatEntity(state.playerState!, (e) => {
      e.stats.power = 25;
    });

    expect(state.playerState!.stats.hp).toBe(50);
    expect(state.playerState!.stats.power).toBe(25);
    // Original state untouched
    expect(original.playerState!.stats.hp).toBe(100);
    expect(original.playerState!.stats.power).toBe(10);
  });
});

describe('cloneCombatState + clearAnimations + animations.push chain', () => {
  it('full step cycle: clone, clear, push leaves prior state untouched', () => {
    const original = makeState(
      makeEntity({ withBuffs: true, withArtefacts: true }),
      makeEntity({ withBuffs: true, withArtefacts: true }),
    );

    const step1 = cloneCombatState(original);
    clearAnimations(step1);
    step1.playerState!.animations.push('attack');
    step1.playerState!.buffs[0].combatImage!.animations!.push('bump');
    step1.playerState!.artefacts[0].animations.push('attack');

    // Original state untouched by step1's pushes
    expect(original.playerState!.animations).toEqual(['bump', 'attack']);
    expect(original.playerState!.buffs[0].combatImage!.animations).toEqual(['bump']);
    expect(original.playerState!.artefacts[0].animations).toEqual(['bump']);

    // Step1 has the expected new state
    expect(step1.playerState!.animations).toEqual(['attack']);
    expect(step1.playerState!.buffs[0].combatImage!.animations).toEqual(['bump']);
    expect(step1.playerState!.artefacts[0].animations).toEqual(['attack']);
  });

  it("two sequential steps do not see each other's animation pushes", () => {
    const original = makeState(makeEntity({}), makeEntity({}));

    const step1 = cloneCombatState(original);
    clearAnimations(step1);
    step1.playerState!.animations.push('attack');

    const step2 = cloneCombatState(step1);
    clearAnimations(step2);
    step2.playerState!.animations.push('hurt');

    expect(step1.playerState!.animations).toEqual(['attack']);
    expect(step2.playerState!.animations).toEqual(['hurt']);
  });
});
