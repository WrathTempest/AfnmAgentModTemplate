import { ManualItem } from '../../../types';
import { spatialRend } from '../../techniques/fist/manual/6/spatialRend';
import { turtleInfusion } from '../../techniques/fist/4/turtleInfusion';
import { aggressiveAdvance } from '../../techniques/fist/2/aggressiveAdvance';
import { backstep } from '../../techniques/fist/2/backstep';
import { perfectDodge } from '../../techniques/fist/5/perfectDodge';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { stabiliseInfusions } from '../../techniques/fist/6/stabiliseInfusions';
import { dragonInfusion } from '../../techniques/fist/3/dragonInfusion';
import { visualiseVictory } from '../../techniques/fist/2/visualiseVictory';
import { visualiseSuccess } from '../../techniques/fist/1/visualiseSuccess';
import { tigerInfusion } from '../../techniques/fist/6/tigerInfusion';
import { concentrateForce } from '../../techniques/fist/5/concentrateForce';
import { phoenixInfusion } from '../../techniques/fist/3/phoenixInfusion';
import { transcendFocus } from '../../techniques/fist/4/transcendFocus';
import { quickstep } from '../../techniques/fist/6/quickstep';
import { retreatingFlash } from '../../techniques/fist/4/retreatingFlash';
import { crashingMountain } from '../../techniques/fist/2/crashingMountain';
import { transcendentBlast } from '../../techniques/fist/4/transcendentBlast';
import { rendingClaw } from '../../techniques/fist/3/rendingClaw';

export const foldedSpaceFistManual: ManualItem = {
  name: 'Folded Space Fist',
  icon: spatialRend.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: spatialRend.name,
  style: {
    name: 'Folded Space Fist',
    stances: [
      {
        name: 'Draw Them Through',
        stance: [
          turtleInfusion.name,
          aggressiveAdvance.name,
          backstep.name,
          aggressiveAdvance.name,
          perfectDodge.name,
          flashingFootwork.name,
          backstep.name,
          stabiliseInfusions.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Cut Across the Pass',
        stance: [
          dragonInfusion.name,
          backstep.name,
          flashingFootwork.name,
          perfectDodge.name,
          visualiseVictory.name,
          visualiseSuccess.name,
          visualiseSuccess.name,
          stabiliseInfusions.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Set the Tiger Claw',
        stance: [
          tigerInfusion.name,
          backstep.name,
          flashingFootwork.name,
          perfectDodge.name,
          visualiseSuccess.name,
          visualiseSuccess.name,
          concentrateForce.name,
          stabiliseInfusions.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Spread the Phoenix Wings',
        stance: [
          phoenixInfusion.name,
          backstep.name,
          flashingFootwork.name,
          perfectDodge.name,
          concentrateForce.name,
          visualiseVictory.name,
          visualiseVictory.name,
          stabiliseInfusions.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Slip Beyond Reach',
        stance: [
          perfectDodge.name,
          flashingFootwork.name,
          visualiseVictory.name,
          visualiseVictory.name,
          transcendFocus.name,
          quickstep.name,
          stabiliseInfusions.name,
          retreatingFlash.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Rake the Opening',
        stance: [
          perfectDodge.name,
          flashingFootwork.name,
          crashingMountain.name,
          transcendentBlast.name,
          transcendentBlast.name,
          quickstep.name,
          stabiliseInfusions.name,
          rendingClaw.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Break the Span',
        stance: [
          perfectDodge.name,
          flashingFootwork.name,
          crashingMountain.name,
          transcendentBlast.name,
          transcendentBlast.name,
          quickstep.name,
          stabiliseInfusions.name,
          spatialRend.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [
            {
              conditions: [
                { condition: 'Deadly Focus', check: '>', value: 60 },
                { condition: 'Flow', check: '>', value: 30 },
              ],
            },
          ],
          rootOperator: 'OR',
          maxCount: 3,
        },
      },
    ],
  },
  description:
    'These are the writings of Yao Jianhong, a sagely elder of the Nine Mountain Sect whose teachings were dismissed for years as cowardly and unsafe. That changed when a disciple expedition forced him to reveal his true power, his combat prowess proving so overwhelming that the entire group returned without a single loss. Impressed by this display, his fellow elders commissioned this manual to preserve his legacy. In the last of his forms a disciple gathers Flow until a single blow can break the space between his fist and the body it strikes.',
  stacks: 1,
  rarity: 'qitouched',
};
