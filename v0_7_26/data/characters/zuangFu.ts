// Art prompt: 1man, solo male character, only one person, elderly xianxia mountain hermit, full body, natural adult proportions, broad stooped build, weathered light-brown skin, swept-back white hair and an enormous flowing white beard, heavy brows, stern thoughtful expression, relaxed idle pose leaning on a gnarled wooden staff, layered dark russet, charcoal, and faded crimson robes, worn leather shoulder mantle, broad bronze belt medallion, loose trousers, sturdy boots
import zuangFuImg from '../../assets/npc/zuangFu.png';
import zuangFuBowingPose from '../../assets/npc/zuangFu-bowing.png';
import zuangFuExaminingPose from '../../assets/npc/zuangFu-examining.png';
import zuangFuLaughingPose from '../../assets/npc/zuangFu-laughing.png';
import zuangFuOfferingPose from '../../assets/npc/zuangFu-offering.png';
import zuangFuPointingPose from '../../assets/npc/zuangFu-pointing.png';
import zuangFuSmilingPose from '../../assets/npc/zuangFu-smiling.png';
import zuangFuStartledPose from '../../assets/npc/zuangFu-startled.png';
import zuangFuWearyPose from '../../assets/npc/zuangFu-weary.png';
import zuangFuWorriedPose from '../../assets/npc/zuangFu-worried.png';
import portrait from '../../assets/npc/zuangFuPortrait.png';
import { Character } from '../../types/character';
import { flag, itemFlag } from '../../util/flag';
import { tr } from '../../util/translation';
import { getNumericReward } from '../../util/getNumericReward';
import { exaltedMountainCleaverRecipe } from '../items/recipes/mount/exaltedMountainCleaverRecipe';
import { liangTiaoVillageName } from '../locations/locationNames';
import {
  houluSlain,
  liangTiaoHouseBonusRooms,
  liangTiaoHouseExpanded,
  liangTiaoHouseRepaired,
  returningHomeComplete,
} from '../quests/questFlags';

const repairCost = getNumericReward(5000, 'meridianOpening', 'Early');

const zuangFuHouseRepairOfferMade = 'zuangFuHouseRepairOfferMade';
const zuangFuHouseRepairStartMonth = 'zuangFuHouseRepairStartMonth';

const zuangFuName = 'Zuang Fu';
export const zuangFu: Character = {
  gender: 'male',
  name: zuangFuName,
  allegiance: undefined,
  bio: 'The ancient elder of Liang Tiao Village, the childhood home of the player before they joined the Nine Mountain Sect. Without the resources of a sect, he has not broken through to even the first cultivation realm, and as such is nearing the end of his natural life. Wise and kind, he manages the village with a careful guiding hand, trying his best to guide them through the dangers of life.',
  image: zuangFuImg,
  poses: {
    bowing: zuangFuBowingPose,
    examining: zuangFuExaminingPose,
    laughing: zuangFuLaughingPose,
    offering: zuangFuOfferingPose,
    pointing: zuangFuPointingPose,
    smiling: zuangFuSmilingPose,
    startled: zuangFuStartledPose,
    weary: zuangFuWearyPose,
    worried: zuangFuWorriedPose,
  },
  portrait: portrait,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'mundane',
      realmProgress: 'Early',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: zuangFuName,
              text: `"How goes your hunt for the Houlu? I'm worried about what that beast will do to the village, if it returns."`,
            },
          ],
        },
        {
          condition: houluSlain,
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: zuangFuName,
                      pose: 'offering',
                      text: `Zuang Fu pours a second cup as you approach. "Three cultivators came asking to meditate outside your house this week. I put them to work on the western fence while they waited." He slides the cup toward you. "If your name draws visitors, the village may as well get a sound fence from it."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: zuangFuName,
                      pose: 'bowing',
                      text: `"The village owes you a great debt for slaying the Houlu. You have become quite the impressive cultivator, {forename}!"`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: `${houluSlain} == 1 && ${zuangFuHouseRepairOfferMade} == 0 && ${liangTiaoHouseRepaired} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'bowing',
              text: `"So, the Houlu is slain. Thank you, {forename}. The village is safe once more." Zuang Fu says, bowing his head respectfully.`,
            },
            {
              kind: 'text',
              text: 'You bow back, then turn to leave but are stopped when the venerable elder clears his throat.',
            },
            {
              kind: 'speech',
              character: zuangFuName,
              text: `"Ahem. I was unsure of your intentions when you first returned, but you have proven yourself to still be loyal to the village. So, I would like to welcome you to take your old house back. The lightning left a touch of the heavens in the ground beneath it, and the plot has become quite the popular spot to cultivate. Rightfully, however, it is yours."`,
            },
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'worried',
              text: tr(
                '"Its condition, I\'m sad to say, does leave much to be desired. The lightning damaged it, and the Houlu-flames torched the remains to ash. Rebuilding it will take time and considerable resources. My estimation puts it at {repairCost} spirit stones. If you do not wish to repair it, I understand. But the plot is yours whenever you desire it."',
                { repairCost: `<num>${repairCost}</num>` },
              ),
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I'll repair it."`,
                  condition: {
                    kind: 'money',
                    amount: repairCost,
                  },
                  children: [
                    {
                      kind: 'money',
                      amount: '-' + repairCost,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'housing-liangTiao',
                    },
                    {
                      kind: 'speech',
                      character: zuangFuName,
                      pose: 'smiling',
                      text: `"A wise choice, I'm sure. The village will be glad to have you back. I'll have the work started immediately, so come see me in a month or two."`,
                    },
                    {
                      kind: 'flag',
                      flag: zuangFuHouseRepairStartMonth,
                      value: 'month',
                      global: true,
                    },
                  ],
                },
                {
                  text: `"I'll think about it"`,
                  children: [
                    {
                      kind: 'speech',
                      character: zuangFuName,
                      text: `"Perfectly understandable. If you change your mind, just come see me again."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'flag',
              flag: zuangFuHouseRepairOfferMade,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'smiling',
              text: `"Stay safe, and may the ancestors watch over you."`,
            },
          ],
        },
        {
          condition: `${zuangFuHouseRepairOfferMade} == 1 && ${zuangFuHouseRepairStartMonth} == 0`,
          event: [
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'smiling',
              text: tr(
                "Have you decided on whether you'd like to rebuild your old home? My estimation puts the work at {repairCost} spirit stones. If you do not wish to repair it, I understand. But the plot is yours whenever you desire it.",
                { repairCost: `<num>${repairCost}</num>` },
              ),
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I'll repair it."`,
                  condition: {
                    kind: 'money',
                    amount: repairCost,
                  },
                  children: [
                    {
                      kind: 'money',
                      amount: '-' + repairCost,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'housing-liangTiao',
                    },
                    {
                      kind: 'speech',
                      character: zuangFuName,
                      pose: 'bowing',
                      text: `"A wise choice, I'm sure. The village will be glad to have you back. I'll have the work started immediately, so come see me in a month or two."`,
                    },
                    {
                      kind: 'flag',
                      flag: zuangFuHouseRepairStartMonth,
                      value: 'month',
                      global: true,
                    },
                  ],
                },
                {
                  text: `"I'll think about it"`,
                  children: [
                    {
                      kind: 'speech',
                      character: zuangFuName,
                      text: `"Perfectly understandable. If you change your mind, just come see me again."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'smiling',
              text: `"Stay safe, and may the ancestors watch over you."`,
            },
          ],
        },
        {
          condition: `${zuangFuHouseRepairStartMonth} != 0 && (month - ${zuangFuHouseRepairStartMonth}) < 3 && ${liangTiaoHouseRepaired} == 0`,
          event: [
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'smiling',
              text: `"Ah, {forename}, good to see you. The work on your house is coming along well. I expect it to be finished in a month or two. I'll let you know when it's ready."`,
            },
          ],
        },
        {
          condition: `${zuangFuHouseRepairStartMonth} != 0 && (month - ${zuangFuHouseRepairStartMonth}) >= 3 && ${liangTiaoHouseRepaired} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'smiling',
              text: `"Ah, {forename}, good to see you. You'll be pleased to know that your house is finally complete! Quite the masterful repair they have done as well, if I do say so myself."`,
            },
            {
              kind: 'flag',
              flag: liangTiaoHouseRepaired,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'bowing',
              text: `"The village owes you a great debt, and I'm sure they'll be glad to have you back. May the ancestors watch over you."`,
            },
          ],
        },
        {
          condition: `${liangTiaoHouseRepaired} == 1 && ${flag(`recipe_` + itemFlag(exaltedMountainCleaverRecipe.name))} == 1 && ${liangTiaoHouseExpanded} == 0`,
          notifyCondition: `1`,
          event: [
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'smiling',
              text: `"{forename}! I'm glad you're back. You know, without you the sect may never have known what was occurring to us little folk. After the tireless work you put in, we spent a lot of time considering how to thank you."`,
            },
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'worried',
              text: `"Unfortunately... we are just some villagers. What we can offer someone is already so little, let alone someone with power growing like yourself."`,
            },
            {
              kind: 'speech',
              character: zuangFuName,
              text: `"Ultimately, we decided to do the only thing we can. Using the power we do have, we came together and expanded your house. A courtyard filled with beautiful vegetation and stunning stone work. Our best masons and our best carpenters put together the most intricate designs everywhere we could."`,
            },
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'offering',
              text: `"And of course, we know cultivators spend much of their time in seclusion, so we paid extra attention to the interior. We spent a lot of energy designing and expanding your house, so you can continue to utilize it for any need!"`,
            },
            {
              kind: 'flag',
              flag: liangTiaoHouseExpanded,
              value: `1`,
              global: true,
            },
            {
              kind: 'flag',
              flag: liangTiaoHouseBonusRooms,
              value: `3`,
              global: true,
            },
            {
              kind: 'speech',
              character: zuangFuName,
              pose: 'offering',
              text: `"It is hardly worthy of the things you've done for us, but I hope you will be pleased with the end result. Myself and all the villagers thank you again for all that you've done {forename}."`,
            },
            {
              kind: 'speech',
              character: zuangFuName,
              text: `"Now! Please do have a look, at the very least, we are confident the craftmanship will please you!"`,
            },
          ],
        },
      ],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: liangTiaoVillageName,
        },
      ],
    },
  ],
  condition: returningHomeComplete,
};
