import { festivalFriendsIntroEvent } from '../events/friendsIntro';
import { piLipUnlocked } from '../characters/piLip/piLipFlags';
import { aeiMaUnlocked } from '../characters/aeiMa/aeiMaFlags';
import type { Quest } from '../../types/quest';
import { tidaoFeng } from '../characters/tidaoFeng/tidaoFeng';
import { firstElder } from '../characters/firstElder';
import { tr } from '../../util/translation';
import { tieOfFateI } from './tieOfFate';
import { trialsOfWorthinessQuest } from './trialsOfWorthinessQuest';
import {
  firstMountainName,
  nineMountainSectName,
  herbGardenName,
  spiritOreMineName,
} from '../locations/locationNames';
import { festivalInductionActive } from '../tutorial/festivalFlags';
import { tutorialComplete, tutorialCompleteMonth } from './questFlags';
import { peersGuidance } from './peersGuidance';
import { earthwoodNectarRecipe } from '../items/recipes/breakthrough/earthwoodNectarRecipe';
import { fleshMoldingPillRecipe } from '../items/recipes/breakthrough/fleshAnnihalationPillRecipe';

export const festivalInductionQuest: Quest = {
  name: 'An Outer Disciple',
  description:
    'Elder Feng has ordered Lu Gian to register you as an Outer Disciple of the Nine Mountain Sect. Break through into Body Forging, then find Lu Gian and the other new disciples on Third Mountain.',
  category: 'main',
  acceptFlags: { [festivalInductionActive]: 1 },
  steps: [
    {
      kind: 'condition',
      hint: 'Go to the Cultivation Chamber and break through into Body Forging.',
      completionCondition: 'realm > 0',
    },
    {
      kind: 'event',
      hint: 'Go to Third Mountain to collect your manual from Lu Gian and meet the rest of your cohort.',
      event: festivalFriendsIntroEvent,
      completionCondition: `${piLipUnlocked} && ${aeiMaUnlocked}`,
    },
    {
      kind: 'event',
      hint: 'Meet Tidao Feng in the sect.',
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: 'As you cross the sect courtyard, Tidao Feng descends onto the stones ahead of you, petals drifting from her sleeves.',
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'smiling',
            text: `"I see you're already settled in. Good, you will need such industriousness if you are going to rise high enough to break the tie of fate between us." She walks over to stand beside you, hands clasped behind her back.`,
          },

          {
            kind: 'quest',
            quest: tieOfFateI.name,
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            text: `"And that means, obviously, that you need to get stronger. For that goal, take these."`,
          },
          {
            kind: 'addRecipe',
            recipe: earthwoodNectarRecipe.name,
          },
          {
            kind: 'addRecipe',
            recipe: fleshMoldingPillRecipe.name,
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'offering',
            text: tr(
              'The <itm>{flesh_molding_recipe}</itm> shows you how to make the pill for your first forging. The <itm>{eye_recipe}</itm> teaches you to craft an infusion reagent. You will need to choose which reagents to use as you forge your body anew. These are my last handouts. I expect a return on my investment, so exceed my expectations. If you stop after one forging, I will be greatly disappointed.',
              {
                flesh_molding_recipe: fleshMoldingPillRecipe.name,
                eye_recipe: `${earthwoodNectarRecipe.name}`,
              },
            ),
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            text: `"As for the rest of your body, speak with your peers and the sect's other elders. No knowledge comes for free, so I imagine you'll need to fulfill some of their requests to learn how to forge the rest of yourself."`,
          },
          {
            kind: 'quest',
            quest: peersGuidance.name,
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'pointing',
            text: tr(
              "Start by heading to the <loc>{loc_firstMountain}</loc>, and proceed through the <loc>{loc_trials}</loc>. Then, you'll be able to meet the <char>{char_firstElder}</char>. He has plenty of time to waste explaining the details to you, unlike myself.",
              {
                loc_firstMountain: firstMountainName,
                loc_trials: 'Trials of Worthiness',
                char_firstElder: firstElder.name,
              },
            ),
          },
          {
            kind: 'quest',
            quest: trialsOfWorthinessQuest.name,
          },
          {
            kind: 'unlockLocation',
            location: firstMountainName,
          },
          {
            kind: 'flag',
            flag: 'firstMountainUnlocked',
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'thoughtful',
            text: `"What else... Ah, yes. The sect distributes resources out annually. It occurs in the sixth month of every year, so make sure you don't miss it."`,
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            text: tr(
              "Lastly, you may also find the sect gathering locations useful. The <loc>{loc_spiritMine}</loc> and the <loc>{loc_herbGarden}</loc>. You won't be able to gather your own materials until the <rlm>{rlm_meridianOpening}</rlm> realm, but you can still purchase materials from others.",
              {
                loc_spiritMine: spiritOreMineName,
                loc_herbGarden: herbGardenName,
                rlm_meridianOpening: tr('Meridian Opening', undefined, 'realm'),
              },
            ),
          },
          {
            kind: 'unlockLocation',
            location: spiritOreMineName,
          },
          {
            kind: 'unlockLocation',
            location: herbGardenName,
          },
          {
            kind: 'flag',
            flag: 'gatheringLocationsUnlocked',
            value: '1',
            global: true,
          },
          {
            kind: 'flag',
            flag: tutorialCompleteMonth,
            value: 'month',
            global: true,
          },
          {
            kind: 'flag',
            flag: tutorialComplete,
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'smiling',
            text: tr(
              "When you attain <rlm>{rlm_meridianOpening}</rlm>, I'll find you again. Until then, good luck.",
              { rlm_meridianOpening: tr('Meridian Opening', undefined, 'realm') },
            ),
          },
        ],
      },
    },
  ],
  rewards: [],
};
