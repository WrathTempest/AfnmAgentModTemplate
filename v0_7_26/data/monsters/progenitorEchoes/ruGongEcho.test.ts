import { expect, it } from 'vitest';
import { advanceRoundBurst, beginRound, initCombat } from '../../../combat/combatActions';
import playerReducer from '../../../store/slices/playerSlice';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { immortalAmplification } from '../../techniques/blood/2/immortalAmplification';
import { universalAmplification } from '../../techniques/blood/4/universalAmplification';
import { waitTechnique } from '../../techniques/none/waitTechnique';
import { ruGongEcho } from './ruGongEcho';

// The reported Cloud build reached about 42% Weakness in round one and hit
// the 90% Power reduction cap in round two. Also cover starting at the cap.
it.each([42, 90])(
  'Ru Gong survives both amplifications from %i%% initial Weakness (#16547)',
  (initialWeakness) => {
    const player = playerReducer(undefined, { type: '@@init' }).player;
    const playerState = createPlayerCombatEntity(player, { previous: {} });
    playerState.stance = { name: 'Idle', techniques: [waitTechnique] };
    let state = initCombat(
      {
        player,
        playerState,
        enemyState: createEnemyCombatEntity(ruGongEcho, {}),
        enemies: [ruGongEcho],
        breakthrough: undefined,
        background: '',
        screenEffect: 'rain',
      },
      {},
      [],
    );

    for (const weakness of [initialWeakness, 90]) {
      mutateCombatEntity(state.enemyState!, (echo) => {
        echo.stats.weakness = weakness;
      });
      state = advanceRoundBurst(beginRound(state));
      expect(state.enemyState?.stats.hp).toBeGreaterThan(0);
    }
    const buffs = state.enemyState?.buffs.map((buff) => buff.name);
    expect(buffs).toContain(universalAmplification.name);
    expect(buffs).toContain(immortalAmplification.name);
  },
);
