import { Typography } from '@mui/material';
import { cloneDeep } from 'lodash';
import React, { useCallback } from 'react';
import Prando from 'prando';
import { useDispatch, useSelector } from 'react-redux';
import { nineRingSoulstone } from '../../../data/items/trophies/nineRingSoulstone';
import { blessingMap } from '../../../data/mysticalRegion/blessings/blessings';
import { locationMap } from '../../../data/locations/locations';
import { initCombat } from '../../../store/slices/combatSlice';
import type { AppDispatch, RootState } from '../../../store';
import {
  CombatStage,
  SoulShardDelveConfig,
  SoulShardDelveRunState,
} from '../../../types/soulShardDelve';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';
import { t } from '../../../util/translation';
import { PortalComponent } from '../../mysticalRegion/PortalComponent';
import { useGameFlags } from '../../../components/hooks/useGameFlags';
import { useKeybinding } from '../../../components/hooks/keybinding/useKeybinding';
import { summarizeRunBlessings } from '../../../util/delveBlessingChoices';
import { repeatDelveEnemyDrops } from './delveCombatRewards';

import dangerBg from '../../../assets/screens/mysticalRegion/battle.png';
import normalPortal from '../../../assets/screens/mysticalRegion/normalPortal.png';

interface Props {
  stage: CombatStage;
  config: SoulShardDelveConfig;
  currentRun: SoulShardDelveRunState;
  /** Extra difficulty multiplier from merged combat copies (1 = none). */
  combatStrengthMult: number;
}

export const DelveCombatStep: React.FC<Props> = ({
  stage,
  config,
  currentRun,
  combatStrengthMult,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();

  const thresholdIndex = useSelector(
    (state: RootState) => state.soulShardDelve.progression?.[config.key]?.thresholdIndex ?? 0,
  );
  const realmProgress: 'Early' | 'Middle' | 'Late' =
    thresholdIndex === 0 ? 'Early' : thresholdIndex === 1 ? 'Middle' : 'Late';

  // A combat stage can return multiple enemies. They are fought as sequential waves
  // inside a single combat (the engine promotes the next once the active one dies),
  // not as a single fight, so pass the whole array through to initCombat.
  const combatCopyCount = currentRun.nodes[currentRun.currentRoomIndex]?.count ?? 1;
  const strength = currentRun.difficultyMultiplier * combatStrengthMult;
  const enemies = stage.buildEnemies(config.monsters, strength).map((enemy) => {
    const clone = cloneDeep(enemy);
    clone.drops = repeatDelveEnemyDrops(clone.drops, combatCopyCount);
    clone.realmProgress = realmProgress;
    return clone;
  });
  if (strength >= 9) {
    enemies[enemies.length - 1].drops.push({ item: nineRingSoulstone, chance: 1, amount: 1 });
  }
  const enemy = enemies[0];

  const portalRng = new Prando(currentRun.currentRoomIndex + currentRun.currentStageIndex);

  // Same logic as the portal onClick below, extracted so Enter can trigger it
  // via useKeybinding without requiring the player to first Tab-focus the
  // portal. Priority 1 matches DelveChestOverlay: dive encounter dialog
  // depth+1 of the first GameDialog, so a settings dialog opening later
  // (lower priority) cleanly suppresses it.
  const enterCombat = useCallback(() => {
    // Run curses empower every wave, so apply them to each enemy in the stage.
    for (const waveEnemy of enemies) {
      if (!waveEnemy.spawnCondition) waveEnemy.spawnCondition = { hpMult: 1, buffs: [] };
      waveEnemy.spawnCondition.buffs.push(
        ...summarizeRunBlessings(currentRun.curses, blessingMap).map(
          ({ blessing: curse, stacks }) => ({
            ...curse.buff,
            name: t('Curse: {name}', {
              name: t(curse.buff.displayName ?? curse.buff.name),
            }),
            colour: 'darkred',
            stacks,
          }),
        ),
      );
    }

    const combatEntity = createPlayerCombatEntity(player, breakthrough);
    combatEntity.buffs.push(
      ...summarizeRunBlessings(currentRun.blessings, blessingMap).map(({ blessing, stacks }) => ({
        ...blessing.buff,
        name: t('Blessing: {name}', {
          name: t(blessing.buff.displayName ?? blessing.buff.name),
        }),
        colour: 'darkgreen',
        stacks,
      })),
    );

    const delveLocation = locationMap[config.location];
    dispatch(
      initCombat({
        player,
        playerState: combatEntity,
        breakthrough,
        enemies,
        enemyState: createEnemyCombatEntity(enemies[0], flags),
        background: delveLocation?.image ?? dangerBg,
        screenEffect: delveLocation?.screenEffect ?? 'chromatic',
      }),
    );
  }, [
    enemies,
    currentRun.curses,
    currentRun.blessings,
    player,
    breakthrough,
    config.location,
    dispatch,
    flags,
  ]);

  useKeybinding(1, { Enter: enterCombat });

  return (
    <PortalComponent
      img={normalPortal}
      rng={portalRng}
      ariaLabel={t('Fight {name}', { name: enemy.name })}
      onClick={enterCombat}
      footer={
        <Typography sx={{ color: 'white', textAlign: 'center', alignSelf: 'center' }}>
          {t('Fight')}
        </Typography>
      }
    />
  );
};
