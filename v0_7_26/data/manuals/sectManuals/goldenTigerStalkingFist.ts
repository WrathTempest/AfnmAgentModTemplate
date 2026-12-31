import { ManualItem } from '../../../types';
import { visualiseReckoning } from '../../techniques/fist/manual/5/visualiseReckoning';
import { turtleInfusion } from '../../techniques/fist/4/turtleInfusion';
import { aggressiveAdvance } from '../../techniques/fist/2/aggressiveAdvance';
import { backstep } from '../../techniques/fist/2/backstep';
import { perfectDodge } from '../../techniques/fist/5/perfectDodge';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { sacrificialThrow } from '../../techniques/fist/3/sacrificialThrow';
import { rippleFist } from '../../techniques/fist/1/rippleFist';
import { visualiseSuccess } from '../../techniques/fist/1/visualiseSuccess';
import { concentrateForce } from '../../techniques/fist/5/concentrateForce';
import { retreatingFlash } from '../../techniques/fist/4/retreatingFlash';
import { pinpointDetonation } from '../../techniques/fist/4/pinpointDetonation';
import { transcendFocus } from '../../techniques/fist/4/transcendFocus';
import { phoenixInfusion } from '../../techniques/fist/3/phoenixInfusion';
import { crashingMountain } from '../../techniques/fist/2/crashingMountain';
import { flickerFist } from '../../techniques/fist/5/flickerFist';
import { longmaStance } from '../../techniques/fist/3/longmaStance';
import { meteorKick } from '../../techniques/fist/1/meteorKick';

export const goldenTigerStalkingFistManual: ManualItem = {
  name: 'Golden Tiger Stalking Fist',
  icon: visualiseReckoning.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: visualiseReckoning.name,
  style: {
    name: 'Golden Tiger Stalking Fist',
    stances: [
      {
        name: 'Take Cover',
        stance: [
          turtleInfusion.name,
          aggressiveAdvance.name,
          backstep.name,
          perfectDodge.name,
          aggressiveAdvance.name,
          flashingFootwork.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Watch the Trail',
        stance: [
          turtleInfusion.name,
          flashingFootwork.name,
          rippleFist.name,
          rippleFist.name,
          perfectDodge.name,
          rippleFist.name,
          visualiseSuccess.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Draw the Quarry',
        stance: [
          turtleInfusion.name,
          flashingFootwork.name,
          perfectDodge.name,
          concentrateForce.name,
          visualiseReckoning.name,
          visualiseReckoning.name,
          retreatingFlash.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Round', check: '<', value: 8 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Slip the Charge',
        stance: [
          turtleInfusion.name,
          flashingFootwork.name,
          perfectDodge.name,
          pinpointDetonation.name,
          transcendFocus.name,
          aggressiveAdvance.name,
          retreatingFlash.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Round', check: '==', value: 8 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Tiger Springs',
        stance: [
          phoenixInfusion.name,
          crashingMountain.name,
          perfectDodge.name,
          flickerFist.name,
          longmaStance.name,
          flashingFootwork.name,
          meteorKick.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Pass Out of Reach',
        stance: [
          flashingFootwork.name,
          visualiseReckoning.name,
          perfectDodge.name,
          transcendFocus.name,
          rippleFist.name,
          aggressiveAdvance.name,
          retreatingFlash.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "The golden tiger once reigned supreme over the land and all its beasts, and in ages past, Progenitor Ying Meihua spoke of no creature with greater reverence. Devoting herself to mastering the essence of this apex predator, its power, mystique, control, and aura, she laid the foundations for techniques that would later achieve perfection. This manual preserves those earlier works, offering insight into her evolving understanding of the tiger's way.",
  stacks: 1,
  rarity: 'qitouched',
};
