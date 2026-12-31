import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { getNumericReward } from '../../../../util/getNumericReward';
import { gaoyuPlateauName } from '../../../locations/locationNames';
import { feathzui } from '../../../monsters/meridianOpening/feathzui';
import { houlu } from '../../../monsters/meridianOpening/houlu';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa1LateEncounters } from './aeiMa1LateEncounters';

export const aeiMa2EarlyEncounters: CharacterEncounter[] = [
  ...aeiMa1LateEncounters,

  // goayu plateau
  createCombatEvent(
    'feathzuiFlock',
    gaoyuPlateauName,
    [
      {
        kind: 'text',
        text: 'As you wander the windswept expanses of the plateau, a bright flash of red catches your attention. Exploring further reveals Aei Ma, crouched behind a boulder, and staring intently at a large flock of Feathzui. When she spots you in turn, she waves you over.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, just the person I wanted to see. I've got a contract out on that lot, but the flock is a bit larger than I'd anticipated. Fancy giving me a hand?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"They won't know what hit them!"`,
      },
    ],
    [feathzui, feathzui, feathzui, feathzui],
    [
      {
        kind: 'text',
        text: 'When the last beast falls before you, Aei Ma lets out a shout of adulation.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Ha! We sure made short work of them. {forename}, you are one deadly fighter. Here, an advance for half the reward, you certainly earned it."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(400, 'meridianOpening', 'Early'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Now, I'd best get these beaks back to the requester and claim my portion. See you around!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the flocks assault, only barely being saved by Aei Ma fending them off and dragging you to safety.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),
  createCombatEvent(
    'houluAlphas',
    gaoyuPlateauName,
    [
      {
        kind: 'text',
        text: 'A strange set of scorch marks catches your attention as you wander the plateau, long streaks of fire intersperced with seared hoof prints. You begin to follow the trail, eyes on the ground, until you walk into something.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"{forename}, the hell. If you walk about that distracted, something is going to kill you." Aei Ma exclaims, pushing you back. "Still, you've wandered in at the perfect time. I'm on the hunt for some especially strong Houlu that have been making trouble in the area. As you can see, they're close. Want to help me defeat them?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Excellent, they're just up ahead."`,
      },
      {
        kind: 'text',
        text: 'Aei Ma leads you along the trail of burns, before the Houlu finally come into sight. Four of them stand in a sheltered alcove between two ridges, their bodies bloated and engorged, veritably bursting with qi.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Two each, seems perfect." Aei Ma says. "Hit them hard, hit them fast, before they can get their flames going."`,
      },
    ],
    [alpha(houlu), alpha(houlu)],
    [
      {
        kind: 'text',
        text: 'When the last beast falls before you, Aei Ma lets out a shout of adulation.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Ha! We sure made short work of them. {forename}, you are one deadly fighter. Here, an advance for half the reward, you certainly earned it."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(500, 'meridianOpening', 'Early'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Now, I'd best get these bodies back to the requester and claim my portion. See you around!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the blazing assault, only barely being saved by Aei Ma fending them off and dragging you to safety.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),
];
