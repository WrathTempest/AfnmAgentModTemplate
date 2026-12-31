// Regression test for issue #9582 (Chasm debuff doesn't apply to Lifeforms).
import { describe, it, expect } from 'vitest';
import type { Buff } from '../../../../types/buff';
import type { PlayerEntity, CombatEntity, StoredStance, EnemyEntity } from '../../../../types/entity';
import type { StoredFigment, BreakthroughState } from '../../../../types';
import type { CombatStep } from '../../../../types/event';
import { handleCombat } from './handleCombat';
import { rootReducer } from '../../../index';
import { getVariablesFromEntity } from '../../../../util/getVariablesFromEntity';

// Mirrors createShugouChasmBuff in src/data/locations/coreFormation/shugouChasm.ts.
const shugouChasmBuff = (): Buff => ({
  name: 'Shugou Chasm',
  icon: 'shugouChasm.png',
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
});

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    imageIndex: 0,
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    qi: 0,
    hp: 100000,
    sex: 'male',
    forename: 'Test',
    surname: 'Player',
    physicalStats: {
      eyes: 5,
      meridians: 5,
      dantian: 5,
      muscles: 10,
      digestion: 5,
      flesh: 50,
    },
    socialStats: {
      age: 20,
      lifespan: 1000,
      battlesense: 0,
      pillsPerRound: 1,
      charisma: 0,
    },
    affinities: {
      fist: 0,
      blossom: 0,
      weapon: 0,
      cloud: 0,
      blood: 0,
      celestial: 0,
      none: 0,
    },
    reputation: {},
    stances: [{ name: 'stance1', techniques: [] }] as StoredStance[],
    knownTechniques: [],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    craftingTechniques: [],
    destiny: [],
    background: [],
    ...overrides,
  }) as unknown as PlayerEntity;

const makeStoredFigment = (id: string): StoredFigment =>
  ({
    id,
    primarySpecies: 'Fateling',
    stances: [{ name: 'stance1', techniques: [] }] as StoredFigment['stances'],
  }) as unknown as StoredFigment;

const makeBreakthrough = (figment: StoredFigment): BreakthroughState => ({
  previous: {},
  lifeFlourishing: {
    evokedFigmentId: figment.id,
    storedFigments: [figment],
    unlockedSpecies: [],
  },
});

const makeStubEnemy = (): EnemyEntity =>
  ({
    name: 'Stub',
    image: 'stub.png',
    imageScale: 1,
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [{ name: 'wait', techniques: [] }],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
  }) as unknown as EnemyEntity;

const combatStep = (enemies: EnemyEntity[]): CombatStep =>
  ({
    kind: 'combat',
    enemies,
    victory: [],
    defeat: [],
  }) as CombatStep;

describe('handleCombat - Chasm debuff applies to lifeform party members (issue #9582)', () => {
  it('routes the Shugou Chasm debuff to the lifeform party member, not just the player', () => {
    const figment = makeStoredFigment('figment1');
    const player = makePlayer();
    const breakthrough = makeBreakthrough(figment);
    const chasm = shugouChasmBuff();

    const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    state.player.player = player;
    state.gameEvent.eventBuffs = [chasm];
    state.breakthrough = breakthrough;
    state.sect.rank = 'innerDisciple';

    handleCombat(state, combatStep([makeStubEnemy()]), {});

    const playerState = state.combat.playerState;
    expect(playerState).toBeDefined();
    expect(playerState!.buffs.some((b) => b.name === 'Shugou Chasm')).toBe(true);

    const lifeformParty = playerState!.party ?? [];
    expect(lifeformParty.length).toBeGreaterThan(0);
    const lifeform = lifeformParty[0];
    expect(lifeform.buffs.some((b) => b.name === 'Shugou Chasm')).toBe(true);
  });

  it('applies pure challenge technique restrictions to the lifeform (issue #15913)', () => {
    const figment = makeStoredFigment('figment1');
    const player = makePlayer();
    const breakthrough = makeBreakthrough(figment);
    const pureTrialBuff: Buff = {
      name: 'Trial of Pure Celestial Mastery',
      icon: 'celestialCrystal.png',
      canStack: false,
      stats: {
        fistDisabled: { value: 1, stat: undefined },
      },
      stacks: 1,
    };
    const regularPlayerBuff: Buff = {
      name: 'Regular player buff',
      icon: 'test.png',
      canStack: false,
      stats: { power: { value: 10, stat: undefined } },
      stacks: 1,
    };

    const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    state.player.player = player;
    state.breakthrough = breakthrough;
    state.sect.rank = 'innerDisciple';

    handleCombat(
      state,
      {
        ...combatStep([makeStubEnemy()]),
        soloOnly: true,
        playerBuffs: [pureTrialBuff, regularPlayerBuff],
      },
      {},
    );

    const lifeform = state.combat.playerState?.party?.[0];
    expect(lifeform).toBeDefined();
    expect(lifeform!.buffs.some((buff) => buff.name === pureTrialBuff.name)).toBe(true);
    expect(lifeform!.buffs.some((buff) => buff.name === regularPlayerBuff.name)).toBe(true);
    expect(getVariablesFromEntity(lifeform!).get('fistDisabled')).toBe(1);
  });
});
