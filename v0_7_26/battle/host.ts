import { loneCommandPiece } from '../data/items/trophies/loneCommandPiece';
import { PLAYER_BATTLE_ID } from './playerProgression';
import type { AppThunk } from '../store';
import type { BattleSnapshot } from '../types/battleSimulation';
import { battleSettled } from './actions';
import { eventBattleRewards } from './rewards';
import {
  battleInstructionComplete,
  battleTrainingVictories,
  battleRaidVictories,
  battleLifesavingTrialComplete,
  battleFinisherTrialComplete,
} from './progressionFlags';

export const settleBattle =
  (id: string, snapshot: BattleSnapshot): AppThunk =>
  (dispatch, getState) => {
    const state = getState();
    if (!snapshot.result || state.battles.active?.id !== id || state.battles.active.settled) return;
    const captured = state.battles.active.initial.encounter;
    const raidId = captured.sectRaid?.id;
    const clearKey = `${captured.name}:${captured.sectRaid?.realm ?? state.battles.realm}`;
    const rewards = state.battles.cleared.includes(clearKey)
      ? { items: [] }
      : state.battles.eventStateSnapshot
        ? (eventBattleRewards(captured.rewards)[snapshot.result.outcome] ?? { items: [] })
        : snapshot.result.rewards;
    const flags: Record<string, number> = {};
    if (raidId && snapshot.result.outcome === 'victory') {
      const previous = state.gameData.flags ?? {};
      if (raidId === 'training') {
        flags[battleTrainingVictories] = (previous[battleTrainingVictories] ?? 0) + 1;
        // Approval is earned on victory, before collecting the lesson reward.
        flags[battleInstructionComplete] = 1;
      } else if (raidId === 'lifesavingTrial') flags[battleLifesavingTrialComplete] = 1;
      else if (raidId === 'finisherTrial') flags[battleFinisherTrialComplete] = 1;
      else {
        flags[battleRaidVictories] = (previous[battleRaidVictories] ?? 0) + 1;
      }
    }
    const result = structuredClone(snapshot.result);
    result.rewards = structuredClone(rewards);
    const deployed = state.battles.active.initial.formation.units;
    if (
      result.outcome === 'victory' &&
      deployed.length === 1 &&
      deployed[0].rosterUnitId === PLAYER_BATTLE_ID &&
      !state.inventory.items.some((item) => item.name === loneCommandPiece.name) &&
      !state.inventory.storage?.some((item) => item.name === loneCommandPiece.name)
    ) {
      result.rewards.items.push({ name: loneCommandPiece.name, stacks: 1 });
    }
    dispatch(
      battleSettled({
        id,
        result,
        rewards: result.rewards,
        clearKey,
        flags,
      }),
    );
  };
