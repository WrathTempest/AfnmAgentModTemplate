import { tr } from '../../util/translation';
import { GameEvent, TriggeredEvent } from '../../types';
import { huaTongName } from '../characters/characterNames';
import { firstElderName } from '../characters/firstElder';
import { huaTong } from '../characters/huaTong';
import { forgingElderGuidanceUnlocked, tongForgingGuidanceUnlocked } from '../flags/unlockFlags';
import { herbGardenName } from '../locations/locationNames';
import { peersMet } from '../quests/questFlags';

const tongForgingGuidance: GameEvent = {
  location: herbGardenName,
  steps: [
    {
      kind: 'text',
      text: `As you wander under the floating islands of the Nine Mountain's herb gardens you are startled by a voice suddenly behind you.`,
    },
    {
      kind: 'speech',
      character: huaTong.name,
      text: `"What do we have here? A fresh new sapling, ready to make their mark in the sect?" Says a young looking figure, with vibrant green hair. There is something... fluid about their features, making the specifics of even simple things like their gender hard to pin down.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: tr('"The {char_firstElder} sent me"', { char_firstElder: firstElderName }),
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: huaTong.name,
      pose: 'smiling',
      text: `"Ah, so <i>you</i> are young {forename}! To clear that old rat's trials so soon after arriving, it is understandable why he spoke so highly of you. In that case, I have here what you are looking for." They say before holding out a wrapped parcel.`,
    },
    {
      kind: 'text',
      text: tr(
        'As you reach for the package, {char_huaTong} pulls their hand back above their head.',
        { char_huaTong: huaTongName },
      ),
    },
    {
      kind: 'speech',
      character: huaTong.name,
      text: `"A little patience, sapling. I have some young creations who need experience in battle, and you are just the right size to teach them."`,
    },
    {
      kind: 'speech',
      character: huaTong.name,
      pose: 'pointing',
      text: `Hua Tong parts the herbs beside the path, revealing a cluster of small leafy figures. "Nine of them. Each is weak, but together they might give you some trouble. Defeat the whole group in one bout, and the parcel is yours. I will step in when either side has had enough."`,
    },
    {
      kind: 'flag',
      flag: peersMet,
      value: `${peersMet} + 1`,
      global: true,
    },
    {
      kind: 'speech',
      character: huaTong.name,
      pose: 'stern',
      text: `"Come and find me here when you are ready. And keep the fighting on the path. You will pay for every herb you trample."`,
    },
  ],
  onCompleteFlags: [
    {
      flag: tongForgingGuidanceUnlocked,
      value: 1,
    },
  ],
};

export const tongForgingGuidanceTrigger: TriggeredEvent = {
  event: tongForgingGuidance,
  name: 'tongForgingGuidanceTrigger',
  trigger: `${forgingElderGuidanceUnlocked} == 1 && ${tongForgingGuidanceUnlocked} == 0 && realm == 1`,
  screens: ['location'],
  locations: [herbGardenName],
};
