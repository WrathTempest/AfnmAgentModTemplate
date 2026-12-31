import { ManualItem } from '../../../types';
import { engorgedBastion } from '../../techniques/blood/manual/5/engorgedBastion';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { internalFocus } from '../../techniques/blood/4/internalFocus';
import { congeal } from '../../techniques/blood/1/congeal';
import { universalAmplification } from '../../techniques/blood/4/universalAmplification';
import { profaneVitality } from '../../techniques/blood/2/profaneVitality';
import { corruptedRepulsion } from '../../techniques/blood/4/corruptedRepulsion';
import { scarletEngorgement } from '../../techniques/blood/5/scarletEngorgement';
import { bloodFont } from '../../techniques/blood/4/bloodFont';
import { profaneStability } from '../../techniques/blood/5/profaneStability';
import { profaneResonance } from '../../techniques/blood/3/profaneResonance';
import { crimsonPerfection } from '../../techniques/blood/3/crimsonPerfection';

export const burdenBearersIronBodyManual: ManualItem = {
  name: "Burden Bearer's Iron Body",
  icon: engorgedBastion.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: engorgedBastion.name,
  style: {
    name: "Burden Bearer's Iron Body",
    stances: [
      {
        name: 'Sign the Bond',
        stance: [
          clottedBarrier.name,
          internalFocus.name,
          congeal.name,
          universalAmplification.name,
          congeal.name,
          profaneVitality.name,
          congeal.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Take the Burden',
        stance: [
          corruptedRepulsion.name,
          engorgedBastion.name,
          scarletEngorgement.name,
          bloodFont.name,
          profaneStability.name,
          profaneResonance.name,
          congeal.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Raise the Bastion',
        stance: [
          engorgedBastion.name,
          scarletEngorgement.name,
          engorgedBastion.name,
          scarletEngorgement.name,
          scarletEngorgement.name,
          congeal.name,
          crimsonPerfection.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Carry the Charge',
        stance: [
          engorgedBastion.name,
          scarletEngorgement.name,
          congeal.name,
          scarletEngorgement.name,
          crimsonPerfection.name,
          congeal.name,
          bloodFont.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Reach the Gate',
        stance: [
          engorgedBastion.name,
          scarletEngorgement.name,
          scarletEngorgement.name,
          engorgedBastion.name,
          scarletEngorgement.name,
          congeal.name,
          crimsonPerfection.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'Jade Serpent bodyguards are paid on delivery, a custom which has done much to shape what the sect teaches them. A disciple could return with the head of the beast that attacked his employer and still owe the family every stone of his fee. For those who take such contracts this manual offers a costly defence. Let the corruption already in your blood swell to its full extent and you can raise a barrier strong enough to stand your ground whilst your charge gets clear.',
  stacks: 1,
  rarity: 'qitouched',
};
