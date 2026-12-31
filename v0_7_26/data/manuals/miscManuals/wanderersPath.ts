import { ManualItem } from '../../../types';
import { coalesce } from '../../techniques/none/ancientTaiKong/coalesce';
import { desperateFlame } from '../../techniques/none/ancientTaiKong/desperateFlame';
import { flameInfusion } from '../../techniques/none/ancientTaiKong/flameInfusion';
import { flamesPath } from '../../techniques/none/ancientTaiKong/flamesPath';
import { ignition } from '../../techniques/none/ancientTaiKong/ignition';
import icon from '../../../assets/manual/celestialManual.png';

export const wanderersPath: ManualItem = {
  kind: 'manual',
  highlightTechnique: flamesPath.name,
  style: {
    name: "Wanderer's Path",
    stances: [
      {
        name: 'Through Fire',
        stance: [
          ignition.name,
          coalesce.name,
          coalesce.name,
          flamesPath.name,
          flamesPath.name,
          coalesce.name,
          ignition.name,
        ],
        stanceRule: {
          kind: 'opener',
          position: 0,
        },
      },
      {
        name: 'Spread Your Control',
        stance: [
          coalesce.name,
          flameInfusion.name,
          flamesPath.name,
          flamesPath.name,
          coalesce.name,
          ignition.name,
          desperateFlame.name,
        ],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
      {
        name: 'Desperate Ignition',
        stance: [
          coalesce.name,
          coalesce.name,
          flameInfusion.name,
          coalesce.name,
          desperateFlame.name,
          desperateFlame.name,
          desperateFlame.name,
        ],
        stanceRule: {
          kind: 'rotation',
          position: 1,
        },
      },
    ],
  },
  name: "Wanderer's Path",
  description:
    "The original inhabitants of Tai Kong were masters of the flame. They believed that to truly master flame you must not enslave or force control over the flame. But instead, one must first learn about your flame. Each step of this manual details the writings of one's journey through enlightenment on the flame. To direct flame is to trust the flame, embrace it, and walk alongside it. Only then can one begin to share their influence upon the flame. To get to that point is already a level most never reach but the level even further, to be accepted by the flame, is one hardly one in a million achieve. At that point, one does not just live with flame and guide their flame, but be protected by the flame.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
