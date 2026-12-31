import { describe, expect, it } from 'vitest';
import reducer, {
  createInitialSectState,
  recordPlayerSectRealmAdvancement,
} from '../store/slices/sectSlice';
import { buildSectHistory } from './sectHistory';

const stamp = (year: number, month = 1, day = 1) => ({ year, month, day });

describe('sect player realm advancement', () => {
  it('records a bottleneck advancement (Early to Middle) in the sect chronicle', () => {
    const initial = createInitialSectState();
    initial.populationEvents = [];

    const state = reducer(
      initial,
      recordPlayerSectRealmAdvancement({
        playerName: 'Chen Ning',
        fromRealm: 'bodyForging',
        toRealm: 'bodyForging',
        fromRealmProgress: 'Early',
        toRealmProgress: 'Middle',
        at: stamp(1066, 8, 5),
      }),
    );

    const playerAdvancements = state.populationEvents.filter(
      (event) => event.kind === 'realmAdvanced' && event.discipleId === 'player',
    );

    expect(playerAdvancements).toHaveLength(1);
    expect(playerAdvancements[0]).toMatchObject({
      kind: 'realmAdvanced',
      discipleId: 'player',
      discipleName: 'Chen Ning',
      fromRealm: 'bodyForging',
      toRealm: 'bodyForging',
      fromRealmProgress: 'Early',
      toRealmProgress: 'Middle',
      at: stamp(1066, 8, 5),
    });
  });

  it('surfaces the recorded player advancement in buildSectHistory', () => {
    const initial = createInitialSectState();
    initial.populationEvents = [];

    const state = reducer(
      initial,
      recordPlayerSectRealmAdvancement({
        playerName: 'Chen Ning',
        fromRealm: 'bodyForging',
        toRealm: 'bodyForging',
        fromRealmProgress: 'Early',
        toRealmProgress: 'Middle',
        at: stamp(1066, 8, 5),
      }),
    );

    const history = buildSectHistory(state, 'Chen Ning');
    const playerAdvancements = history.filter(
      (entry) => entry.kind === 'realmAdvanced' && entry.memberId === 'player',
    );

    expect(playerAdvancements).toHaveLength(1);
    expect(playerAdvancements[0]).toMatchObject({
      memberName: 'Chen Ning',
      fromRealm: 'bodyForging',
      toRealm: 'bodyForging',
      fromRealmProgress: 'Early',
      toRealmProgress: 'Middle',
    });
  });

  it('records a full realm breakthrough (mundane to bodyForging) in the sect chronicle', () => {
    const initial = createInitialSectState();
    initial.populationEvents = [];

    const state = reducer(
      initial,
      recordPlayerSectRealmAdvancement({
        playerName: 'Chen Ning',
        fromRealm: 'mundane',
        toRealm: 'bodyForging',
        fromRealmProgress: 'Early',
        toRealmProgress: 'Early',
        at: stamp(1066, 3, 12),
      }),
    );

    const playerAdvancements = state.populationEvents.filter(
      (event) => event.kind === 'realmAdvanced' && event.discipleId === 'player',
    );

    expect(playerAdvancements).toHaveLength(1);
    expect(playerAdvancements[0]).toMatchObject({
      fromRealm: 'mundane',
      toRealm: 'bodyForging',
      fromRealmProgress: 'Early',
      toRealmProgress: 'Early',
    });
  });
});