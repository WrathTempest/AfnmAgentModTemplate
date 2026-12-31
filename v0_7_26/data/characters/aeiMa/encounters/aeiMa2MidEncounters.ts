import { CharacterEncounter } from '../../../../types/character';
import { getNumericReward } from '../../../../util/getNumericReward';
import { theAscentName } from '../../../locations/locationNames';
import { shanwonui } from '../../../monsters/meridianOpening/shanwonui';
import { xuanBian } from '../../../monsters/meridianOpening/xuanBian';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa2EarlyEncounters } from './aeiMa2EarlyEncounters';

export const aeiMa2MidEncounters: CharacterEncounter[] = [
  ...aeiMa2EarlyEncounters,

  // the ascent
  createCombatEvent(
    'shanwonuiBlockage',
    theAscentName,
    [
      {
        kind: 'text',
        text: 'You are maneuvering the treacherously thin paths of The Ascent, when a familiar red-haired figure comes ito view. Aei Ma is standing before a giant shell, a whole swarm of similar creatures having affixed themselves to the wall, entirely blocking the path.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'angry',
        text: `Letting out a cry of rage, Aei Ma turns and freezes as she spot you. "{forename}, hi. I... uh... The path is blocked." She shakes her head and regains her composure. "I think I can break through, but would sure appreciate the assistance in handling the flock when if they all wake. You up to give me a hand?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Excellent. I'll hit this lump, you handle any that try to circle around. And be careful!"`,
      },
    ],
    [shanwonui, shanwonui, shanwonui, shanwonui],
    [
      {
        kind: 'text',
        text: 'When the last beast falls before you, Aei Ma lets out a shout of adulation.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"That'll teach them to block the path. Cursed beasts. Thank you, {forename}, I really didn't want to have to find another route around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the assault, only barely being saved by Aei Ma fending them off and dragging you to safety.',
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
    'zuanBianHunting',
    theAscentName,
    [
      {
        kind: 'text',
        text: 'You are maneuvering the treacherously thin paths of The Ascent, when a familiar red-haired figure comes ito view. Aei Ma is crouched at the edge of a cave, cautiously peering within. When she spots you, she waves you over.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, you arrived at the perfect time. That there is a cave filled to bursting with Xuan Bian. I have a contract on their wings, want to give me a hand with wiping them out?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Thank you. We'll hit them hard and fast, before they can swarm and overwhelm us. And on that note, go!"`,
      },
    ],
    [xuanBian, xuanBian, xuanBian, xuanBian],
    [
      {
        kind: 'text',
        text: 'When the last beast falls before you, Aei Ma lets out a shout of adulation.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"That was smooth! Well done {forename}, you are one fearsome fighter. Here, a portion of the reward, for your help."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(400, 'meridianOpening', 'Middle'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Now, I'd best get these wings harvested and back to the requester. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the assault, only barely being saved by Aei Ma fending them off and dragging you to safety.',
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
