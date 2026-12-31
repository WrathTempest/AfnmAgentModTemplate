import { Typography } from '@mui/material';
import { cloneDeep } from 'lodash';
import React, { useCallback } from 'react';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { blessingMap } from '../../data/mysticalRegion/blessings/blessings';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { t } from '../../util/translation';
import { getPortalImg } from './getPortalImg';
import { PortalComponent } from './PortalComponent';
import { EnemyEntity, MysticalKeyItem, RegionProgress, RootState } from '../../types';
import Prando from 'prando';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../store';

import dangerBg from '../../assets/screens/mysticalRegion/battle.png';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { getProgressDesc } from './getProgressDesc';
import { initCombat } from '../../store/slices/combatSlice';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';

interface EncounterPortalProps {
  mysticalKey: MysticalKeyItem;
  rng: Prando;
  pool: EnemyEntity[];
  encounterName: string;
  currentProgress: RegionProgress;
}

export const EncounterPortal: React.FC<EncounterPortalProps> = ({
  mysticalKey,
  rng,
  pool,
  encounterName,
  currentProgress,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const region = useSelector((state: RootState) => state.mysticalRegion);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();

  const encounter = pool[rng.nextInt(0, pool.length - 1)];

  // Extracted from the portal onClick so Enter can trigger the encounter via
  // useKeybinding without requiring the player to first Tab-focus the portal.
  // Priority 1 matches the first GameDialog wrapping the mystical region; see
  // DelveCombatStep for the same pattern.
  const startEncounter = useCallback(() => {
    const enemy = cloneDeep(encounter);
    enemy.realmProgress = mysticalKey.difficulty;
    if (!enemy.spawnCondition) {
      enemy.spawnCondition = {
        hpMult: 1,
        buffs: [],
      };
    }

    enemy.spawnCondition.buffs.push(
      ...[...mysticalKey.factionCurses, ...region.curses].map((e) => {
        const curse = blessingMap[e];
        return {
          ...curse.buff,
          displayName: t('Curse of {name}', {
            name: t(curse.buff.displayName ?? curse.buff.name),
          }),
          colour: 'darkred',
          stacks: curse.stacks,
        };
      }),
    );

    const combatEntity = createPlayerCombatEntity(player, breakthrough);
    combatEntity.buffs.push(
      ...region.blessings.map((e) => {
        const blessing = blessingMap[e];
        return {
          ...blessing.buff,
          name: t('Blessing of {name}', {
            name: t(blessing.buff.displayName ?? blessing.buff.name),
          }),
          colour: 'darkgreen',
          stacks: blessing.stacks,
        };
      }),
    );

    dispatch(
      initCombat({
        player: player,
        playerState: combatEntity,
        breakthrough,
        enemies: [enemy],
        enemyState: createEnemyCombatEntity(enemy, flags),
        background: dangerBg,
        screenEffect: 'chromatic',
      }),
      flags,
    );
  }, [encounter, mysticalKey, region, player, breakthrough, dispatch, flags]);

  useKeybinding(1, { Enter: startEncounter });

  return (
    <PortalComponent
      img={getPortalImg(currentProgress)}
      rng={rng}
      ariaLabel={t('{encounterName}: Fight {enemyName}', {
        encounterName,
        enemyName: encounter.name,
      })}
      onClick={startEncounter}
      footer={
        <Typography sx={{ color: 'white', textAlign: 'center', alignSelf: 'center' }}>
          {t(encounterName)}
        </Typography>
      }
      tooltip={<TooltipLine>{getProgressDesc(currentProgress)}</TooltipLine>}
    />
  );
};
