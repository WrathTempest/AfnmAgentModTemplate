import { ManualItem } from '../../../types';
import { stabiliseStances } from '../../techniques/fist/manual/6/stabiliseStances';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { backstep } from '../../techniques/fist/2/backstep';
import { perfectDodge } from '../../techniques/fist/5/perfectDodge';
import { baihuStance } from '../../techniques/fist/5/baihuStance';
import { longmaStance } from '../../techniques/fist/3/longmaStance';
import { quickstep } from '../../techniques/fist/6/quickstep';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { rippleFist } from '../../techniques/fist/1/rippleFist';
import { concentrateForce } from '../../techniques/fist/5/concentrateForce';
import { sealMeridian } from '../../techniques/fist/1/sealMeridian';
import { disruptDantian } from '../../techniques/fist/4/disruptDantian';
import { exposeMeridian } from '../../techniques/fist/5/exposeMeridian';
import { meridianWounding } from '../../techniques/fist/6/meridianWounding';
import { immortalBody } from '../../techniques/fist/6/immortalBody';
import { retreatingFlash } from '../../techniques/fist/4/retreatingFlash';
import { focusBlast } from '../../techniques/fist/2/focusBlast';
import { flickerFist } from '../../techniques/fist/5/flickerFist';
import { meteorKick } from '../../techniques/fist/1/meteorKick';
import { goldenTigerStrike } from '../../techniques/fist/5/goldenTigerStrike';

export const leiShinsThreeBeastFormsManual: ManualItem = {
  name: "Lei Shin's Three Beast Forms",
  icon: stabiliseStances.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: stabiliseStances.name,
  style: {
    name: "Lei Shin's Three Beast Forms",
    stances: [
      {
        name: 'Assume the Forms',
        stance: [
          craneStance.name,
          backstep.name,
          perfectDodge.name,
          baihuStance.name,
          longmaStance.name,
          quickstep.name,
          flashingFootwork.name,
          stabiliseStances.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Catch the Wrist',
        stance: [
          backstep.name,
          flashingFootwork.name,
          perfectDodge.name,
          rippleFist.name,
          stabiliseStances.name,
          rippleFist.name,
          quickstep.name,
          concentrateForce.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Press the Meridian',
        stance: [
          backstep.name,
          concentrateForce.name,
          quickstep.name,
          perfectDodge.name,
          sealMeridian.name,
          stabiliseStances.name,
          disruptDantian.name,
          exposeMeridian.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Withdraw the Foot',
        stance: [
          backstep.name,
          flashingFootwork.name,
          perfectDodge.name,
          meridianWounding.name,
          quickstep.name,
          stabiliseStances.name,
          immortalBody.name,
          retreatingFlash.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Loose the Tiger',
        stance: [
          flashingFootwork.name,
          perfectDodge.name,
          focusBlast.name,
          flickerFist.name,
          meteorKick.name,
          stabiliseStances.name,
          quickstep.name,
          goldenTigerStrike.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'As one proceeds higher into the path of cultivation, the greatest threat becomes other cultivators. Fights over the limited resources, disputes over authority, and clashes of pride, they all lead to deadly conflict. Elder Lei Shin developed these stances during the reign of the Gian to support his meridian-sealing arts. He could carry the strength of one beast form into the next whilst denying his opponents the use of their own cultivation. Applied to great effect during the great world tournament, his style won the Nine Mountains resources that buoyed the rise of its disciples for generations after.',
  stacks: 1,
  rarity: 'qitouched',
};
