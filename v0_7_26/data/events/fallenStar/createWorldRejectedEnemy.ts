import worldRejectionIcon from '../../../assets/monster/techniques/buffBig2.png';
import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';
import { tr } from '../../../util/translation';

const worldRejection: Buff = {
  name: 'World Rejection',
  icon: worldRejectionIcon,
  canStack: false,
  stats: {
    weakness: { value: 100, stat: undefined },
    vulnerability: { value: 100, stat: undefined },
    healingBoost: { value: -100, stat: undefined },
    barrierBoost: { value: -100, stat: undefined },
  },
  stacks: 1,
};

export const createWorldRejectedEnemy = (
  enemy: EnemyEntity,
  name: string,
  hpMult: number,
  powerMult: number,
): EnemyEntity => ({
  ...enemy,
  name,
  displayName: tr('World-Rejected {name}', {
    name: enemy.displayName ?? enemy.name,
  }),
  hideFromCompendium: true,
  statMultipliers: { power: powerMult },
  spawnCondition: {
    hpMult,
    buffs: [worldRejection],
  },
});
