import { cloneDeep } from 'lodash';
import {
  CombatDelveRoomStepKind,
  CombatStage,
  DelveRoom,
  DelveRoomConfig,
  DelveRoomStage,
  DelveRoomStepConfig,
} from '../../../types/soulShardDelve';
import { Buff } from '../../../types/buff';
import { applyDifficulty, blessingStage, curseStage } from './stageHelpers';
import { redoublingFuryBlessing } from '../../mysticalRegion/blessings/redoublingFury';
import { blessingPool, cursePool } from '../../mysticalRegion/blessings/blessings';

import endureIcon from '../../../assets/blessing/ignoreHarm.png';
import { randomInt } from '../../../util/randomInt';

export const deathlessBuff: Buff = {
  name: 'Deathless',
  icon: endureIcon,
  canStack: false,
  stats: undefined,
  tooltip: 'Survives a killing blow, restoring health to 40% of maximum.',
  endurePercent: 0.4,
  stacks: 1,
};

const combatStepBuilders: Record<CombatDelveRoomStepKind, () => CombatStage> = {
  mobCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const enemy = applyDifficulty(
        cloneDeep(monsters.mob[randomInt(0, monsters.mob.length - 1)]),
        difficultyMult,
      );
      return [enemy];
    },
  }),
  // Swarm: three weak shades at once. Player damage is split across every living
  // body, so heavy single-hit builds clear it slowly while three attackers chip
  // away each round.
  swarmCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const pickMob = () =>
        applyDifficulty(
          cloneDeep(monsters.mob[randomInt(0, monsters.mob.length - 1)]),
          difficultyMult * 0.25,
        );
      const root = pickMob();
      root.party = [pickMob(), pickMob()];
      return [root];
    },
  }),
  eliteCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const enemy = applyDifficulty(
        cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
        difficultyMult,
      );
      return [enemy];
    },
  }),
  // Sequential waves: every entry in the returned array is fought one after another
  // inside a single combat (the engine promotes the next once the active one dies),
  // and the waiting waves appear as companions that chip the player each round (engine
  // horde buffs). That is what makes a wave room one continuous gauntlet instead of
  // several separate fights.
  //
  // Triad: three aspects of even strength, back to back. Consistent high pressure
  // throughout, with two elites always chipping while you focus the third.
  trioCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const pickElite = () =>
        applyDifficulty(
          cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
          difficultyMult,
        );
      return [pickElite(), pickElite(), pickElite()];
    },
  }),
  // Horde: a rising wave of two weak shades that builds to a single aspect. The elite
  // comes last, so the fight escalates from light chip pressure to a real threat as
  // the waves thin out. Distinct from the trio, which is three even elites.
  hordeCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const pickMob = () =>
        applyDifficulty(
          cloneDeep(monsters.mob[randomInt(0, monsters.mob.length - 1)]),
          difficultyMult,
        );
      const elite = applyDifficulty(
        cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
        difficultyMult,
      );
      return [pickMob(), pickMob(), elite];
    },
  }),
  // Reinforcement: a dominant aspect leader backed by a single shade escort that
  // rises once when struck down, so the add keeps returning while you focus the
  // leader.
  reinforcementCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const leader = applyDifficulty(
        cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
        difficultyMult * 0.75,
      );
      const escort = applyDifficulty(
        cloneDeep(monsters.mob[randomInt(0, monsters.mob.length - 1)]),
        difficultyMult * 0.25,
      );
      escort.spawnCondition = { hpMult: 1, buffs: [cloneDeep(deathlessBuff)] };
      leader.party = [escort];
      return [leader];
    },
  }),
  // Augmented elite: a lone aspect that grows stronger every round via Redoubling
  // Fury (power ramps +5%/round up to +50%). A damage race: burst it down before
  // the ramp gets out of hand.
  augmentedEliteCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const enemy = applyDifficulty(
        cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
        difficultyMult * 0.8,
      );
      enemy.spawnCondition = { hpMult: 1, buffs: [cloneDeep(redoublingFuryBlessing.buff)] };
      return [enemy];
    },
  }),
  dualCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const root = applyDifficulty(
        cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
        difficultyMult * 0.55,
      );
      root.party = [
        applyDifficulty(
          cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
          difficultyMult * 0.55,
        ),
      ];
      return [root];
    },
  }),
  tetheredCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const root = applyDifficulty(
        cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
        difficultyMult * 0.55,
      );
      root.spawnCondition = { hpMult: 1, buffs: [cloneDeep(deathlessBuff)] };
      const escort = applyDifficulty(
        cloneDeep(monsters.mob[randomInt(0, monsters.mob.length - 1)]),
        difficultyMult * 0.55,
      );
      escort.spawnCondition = { hpMult: 1, buffs: [cloneDeep(deathlessBuff)] };
      root.party = [escort];
      return [root];
    },
  }),
  // Penalty: a full-strength aspect carrying a random defensive, sustain, or trick
  // curse (extra protection, a heal, a delayed detonation, stacking weakness). An
  // attrition fight that punishes slow play rather than a raw damage race.
  penaltyCombat: () => ({
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const enemy = applyDifficulty(
        cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
        difficultyMult,
      );
      const cursing = cursePool[randomInt(0, cursePool.length - 1)];
      enemy.spawnCondition = { hpMult: 1, buffs: [cloneDeep(cursing.buff)] };
      return [enemy];
    },
  }),
};

function buildStage(step: DelveRoomStepConfig): DelveRoomStage {
  switch (step.kind) {
    case 'reward':
      return { kind: 'reward', rewards: step.rewards };
    case 'blessing':
      return blessingStage(blessingPool, step.count);
    case 'curse':
      return curseStage(cursePool, step.count);
    default:
      return combatStepBuilders[step.kind]();
  }
}

export function buildDelveRoom(config: DelveRoomConfig): DelveRoom {
  return {
    name: config.id,
    displayName: config.displayName,
    description: config.description,
    stages: config.steps.map(buildStage),
  };
}
