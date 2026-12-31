import { Quest } from '../../../types/quest';
import { diaoShuName } from '../../characters/characterNames';
import { blossomRuin2FirstVisit } from '../../locations/coreFormation/blossomRuin2';
import { dongTiaoTranslationUnlocked } from '../questFlags';

export const theFirmamentsEnigma: Quest = {
  name: "The Firmament's Enigma",
  description: 'Diao Shu has asked you to investigate the Shattered Crucible Ruin.',
  category: 'main',
  steps: [
    {
      kind: 'condition',
      hint: 'Travel to the Shattered Crucible Ruins in the north east of the Northern Wastes, and discover what lies within.',
      completionCondition: blossomRuin2FirstVisit,
    },
    {
      kind: 'condition',
      hint: 'Find a way to translate the tablet fragments',
      completionCondition: dongTiaoTranslationUnlocked,
    },
    {
      kind: 'speakToCharacter',
      character: diaoShuName,
      hint: 'Bring the tablet fragments back to Diao Shu to be translated',
      event: [
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"Good to see you! I guess from that look in your eyes that you'll be wanting a translation of those tablet fragments you retrieved. I have it right here, somewhere."`,
        },
        {
          kind: 'text',
          text: 'She turns and begins riffling through stacks of disorganized papers in her tent, muttering to herself as she goes. After a few minutes, she emerges with a small, leather-bound book, its pages yellowed and covered in a scrawling script. Carefully, she pulls one such page free and hands it to you.',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'examining',
          text: `"Interesting little bit of writing, a warning of some kind. Lacking the context to understand the specifics however, which is a shame. But take a read, decide for yourself."`,
        },
        {
          kind: 'text',
          text: "You look down at the paper, squinting in an attempt to decipher Diao Shu's atrocious brushwork, but little by little the meaning makes itself clear.",
        },
        {
          kind: 'text',
          text: '<i><b>Do not seek entrance, the keystone is - and tampering will lead to the doom of all. Only access permitted - the echo - seek approval and open the way. Trespassers will be - eternal soul.</b></i>',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"Fascinating right? I can't wait to see what's in there. Sadly, that formation is beyond me, I would wager beyond even a master of the Life Flourishing realm. That says to me that its Dong Tiang's own work, and a progenitor-level secret is something that I <i>want</i>."`,
        },
        {
          kind: 'speech',
          character: diaoShuName,
          text: `"If I find out anything else, I'll tell you. You do the same, alright?"`,
        },
      ],
    },
    {
      kind: 'condition',
      hint: 'Find a way to enter the door within the Shattered Crucible Ruin (Not available in this game version)',
      completionCondition: '0',
    },
  ],
  rewards: [],
};
