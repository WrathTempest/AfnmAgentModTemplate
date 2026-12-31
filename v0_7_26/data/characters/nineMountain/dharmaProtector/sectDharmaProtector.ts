import { wardingStroke } from '../../../battleArts/enlightenment/shelterScript/wardingStroke';
import { releaseSanctuary } from '../../../battleArts/enlightenment/shelterScript/specials/releaseSanctuary';
import { guardingBreath } from '../../../battleArts/none/utility/guardingBreath';
import { sanctuaryScripture } from '../../../battleArts/enlightenment/finisher/sanctuaryScripture';
import { lastBreath } from '../../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../../types';
import image from '../../../../assets/npc/dharmaProtectorMO.png';
import dharmaProtectorMOBowingPose from '../../../../assets/npc/dharmaProtectorMO-bowing.png';
import { dharmaProtectorName } from '../../characterNames';
import { tutorialComplete } from '../../../quests/questFlags';
import { transportSwordMap } from '../../../items/mount/transportSword';
import portraitAsset from '../../../../assets/npc/dharmaProtectorMOPortrait.png';
import offensiveImageAsset from '../../../../assets/npc/dharmaProtectorMO-offensive.png';

export const dharmaProtector: Character = {
  battleLoadout: {
    martial: wardingStroke,
    special: releaseSanctuary,
    utility: guardingBreath,
    finisher: sanctuaryScripture,
    lifesaving: lastBreath,
  },
  gender: 'neutral',
  name: 'dharmaProtector',
  displayName: dharmaProtectorName,
  ignoresCompanionLimit: true,
  allegiance: `Nine Mountains`,
  bio: "A dharma protector from the nine mountains sect. They've taken up a protection role for one of the sect's disciples, and is a clear indication of the sect's interest in their contracted protectee.",
  condition: tutorialComplete,
  definitions: [
    {
      kind: 'companion',
      condition: '1',
      realm: `qiCondensation`,
      realmProgress: 'Late',
      mount: transportSwordMap.qiCondensation,
      stats: [],
      locations: [],
      encounters: [],
      talkInteraction: [
        {
          condition: `1`,
          event: [
            {
              kind: 'speech',
              character: 'dharmaProtector',
              pose: 'bowing',
              text: `"What is it that you need {forename}?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What are you duties while with me?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: 'dharmaProtector',
              text: `"My sole task is to ensure your survival. The sect wants you to grow, but not in a totally safe environment. I will lend you aid in bolstering your barriers, but that is all."`,
            },
            {
              kind: 'speech',
              character: 'dharmaProtector',
              pose: 'bowing',
              text: `"As such, I'll get back to focusing, I'm watching for threats constantly. If you need to travel feel free, I'll notice and follow along."`,
            },
          ],
        },
      ],
    },
  ],
  portrait: portraitAsset,
  image,
  poses: {
    bowing: dharmaProtectorMOBowingPose,
  },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
  followInteraction: {
    grantsApproval: false,
    formParty: [
      {
        kind: 'speech',
        character: 'dharmaProtector',
        pose: 'bowing',
        text: `"For these next five months, you have me at your command."`,
      },
      {
        kind: 'speech',
        character: 'dharmaProtector',
        pose: 'bowing',
        text: `"I'll do my utmost to ensure your safety."`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        barrierMitigation: {
          value: 9,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.35,
            scalesWithCharisma: true,
            stat: 'power',
          },
        },
      ],
      stacks: 1,
    },
    cooldown: 1,
    dissolveParty: [
      {
        kind: 'speech',
        character: 'dharmaProtector',
        pose: 'bowing',
        text: `"I have fulfilled my contract {forename}, I will be heading back to the sect now."`,
      },
      {
        kind: 'speech',
        character: 'dharmaProtector',
        text: `"I look forward to you utilizing my skills in the future."`,
      },
    ],
  },
};

export const dharmaProtectors: Character[] = [dharmaProtector];
