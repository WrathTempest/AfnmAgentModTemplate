import { cloneDeep } from 'lodash';
import type { AppDispatch } from '../store';
import { recordAddDroplet } from '../store/slices/monthSlice';
import { updatePlayer } from '../store/slices/playerSlice';
import { BreakthroughState, PlayerEntity } from '../types';
import { getFullItem } from './getFullItem';
import { getRealmQi } from './getMaxQi';
import { getMaxQiDroplets } from './getMaxQiDroplets';
import { getQiCondenseMultiplier } from './getQiCondenseMultiplier';

export const getCondensationCost = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): { qi: number } => {
  const artDef = breakthrough.qiCondensation?.art;
  const art = artDef ? getFullItem(artDef) : undefined;

  if (art?.kind !== 'condensation_art') {
    return {
      qi: 0,
    };
  }

  const efficiency = 1 / getQiCondenseMultiplier(player, breakthrough);

  const maxQi = getRealmQi(player.realm, player.realm === 'qiCondensation' ? 'Late' : 'Early');
  const qiCost = Math.floor(maxQi * efficiency);

  return {
    qi: qiCost,
  };
};

export const canCondense = (player: PlayerEntity, breakthrough: BreakthroughState): boolean => {
  const { qi: qiCost } = getCondensationCost(player, breakthrough);

  const maxDroplets = getMaxQiDroplets(player, breakthrough);

  let canCondense = player.qi >= qiCost && (player.qiDroplets ?? 0) < maxDroplets;

  return canCondense;
};

export const doCondense = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  dispatch: AppDispatch,
) => {
  const { qi: qiCost } = getCondensationCost(player, breakthrough);

  const maxDroplets = getMaxQiDroplets(player, breakthrough);
  const producedDroplets = 1;

  const newPlayer = { ...player };
  newPlayer.qiDroplets = Math.min(maxDroplets, (newPlayer.qiDroplets ?? 0) + producedDroplets);
  newPlayer.qi -= qiCost;

  dispatch(recordAddDroplet(producedDroplets));

  dispatch(updatePlayer(newPlayer));
};

export const getMaxCondensation = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): { droplets: number; qiCost: number; hpCost: number; moneyCost: number } => {
  const tempPlayer = cloneDeep(player);

  const { qi: qiCost } = getCondensationCost(tempPlayer, breakthrough);
  const producedDroplets = 1;

  const total: { droplets: number; qiCost: number; hpCost: number; moneyCost: number } = {
    droplets: 0,
    qiCost: 0,
    hpCost: 0,
    moneyCost: 0,
  };

  while (canCondense(tempPlayer, breakthrough)) {
    total.qiCost += qiCost;

    tempPlayer.qi -= qiCost;
    tempPlayer.qiDroplets = Math.min(
      getMaxQiDroplets(tempPlayer, breakthrough),
      (tempPlayer.qiDroplets ?? 0) + producedDroplets,
    );
  }

  total.droplets = (tempPlayer.qiDroplets ?? 0) - (player.qiDroplets ?? 0);

  return total;
};

export const doCondenseAll = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  dispatch: AppDispatch,
) => {
  const { droplets, qiCost } = getMaxCondensation(player, breakthrough);
  if (droplets <= 0) {
    return;
  }

  const newPlayer = { ...player };
  newPlayer.qiDroplets = (newPlayer.qiDroplets ?? 0) + droplets;
  newPlayer.qi -= qiCost;

  dispatch(recordAddDroplet(droplets));
  dispatch(updatePlayer(newPlayer));
};
