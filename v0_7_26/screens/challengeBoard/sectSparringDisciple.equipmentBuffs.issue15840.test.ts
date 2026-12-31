import { beforeAll, describe, expect, it } from 'vitest';
import { registerTriggerEffectFunc } from '../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../combat/effects/triggerEffectsImpl';
import { initCombat } from '../../combat/combatActions';
import { empowerTalismanMap } from '../../data/items/talisman/empowerTalisman';
import { rootReducer } from '../../store';
import type { CombatState } from '../../types/reduxState';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { buildSubmissionToEnemyEntity, createChallengerCombatEntity } from './sectSparringDisciple';
import type { ServerRosterEntry } from '../../data/patreon/patreonSupporters';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

describe('challenge seal equipment buffs', () => {
  it('does not apply submitted talisman buffs twice when combat starts', () => {
    const entry: ServerRosterEntry = {
      displayName: 'Empower Talisman Regression',
      realm: 'bodyForging',
      realmProgress: 'Late',
      knownTechniques: [],
      currentStyle: null,
      equipment: {
        clothing: undefined,
        mount: undefined,
        talismans: [{ name: empowerTalismanMap.bodyForging.name }],
        artefacts: [],
      },
      physicalStatRelativeRatios: {
        eyes: 0.4,
        muscles: 0.2,
        flesh: 0.1,
        meridians: 0.1,
        dantian: 0.1,
        digestion: 0.1,
      },
    };
    const enemy = buildSubmissionToEnemyEntity(entry);
    const player = rootReducer(undefined, { type: '@@INIT' }).player.player;
    const challenger = createChallengerCombatEntity(entry, {});
    // Older saves predate the equipmentInitialized marker but already contain
    // buffs added by createChallengerCombatEntity.
    delete challenger.equipmentInitialized;
    const initialStacks = challenger.buffs.find(
      (buff) => buff.name === empowerTalismanMap.bodyForging.name,
    )?.stacks;

    const payload = {
      player,
      playerState: { ...createEnemyCombatEntity(enemy, {}), entityType: 'Player' },
      enemyState: challenger,
      enemies: [enemy],
      breakthrough: undefined,
      background: '',
      screenEffect: 'dust',
    } satisfies CombatState;
    const combat = initCombat(payload, {}, []);
    const combatEnemyState = combat.enemyState;
    if (!combatEnemyState) throw new Error('Missing challenger combat entity');
    const combatStacks = combatEnemyState.buffs.find(
      (buff) => buff.name === empowerTalismanMap.bodyForging.name,
    )?.stacks;

    expect(initialStacks).toBe(9);
    expect(combatStacks).toBe(9);
    expect(combatEnemyState.equipmentInitialized).toBe(true);
  });
});
