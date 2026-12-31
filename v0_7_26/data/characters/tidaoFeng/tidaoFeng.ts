import { nourishingPetals } from '../../battleArts/blossom/bloomSap/nourishingPetals';
import { seedbed } from '../../battleArts/blossom/bloomSap/specials/seedbed';
import { guardingBreath } from '../../battleArts/none/utility/guardingBreath';
import { returningSpring } from '../../battleArts/blossom/finisher/returningSpring';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
// Art prompt: 1woman, female character, solo, only one person, adult xianxia blossom cultivator and Fifth Sect Elder, full body, natural adult proportions, tall voluptuous build, fair skin, narrow amber-red eyes, heavy black and coral-red eye makeup, symmetrical red blossom marking across her forehead, small pursed red lips, cold imperious expression, extremely long pastel-pink hair flowing behind her, thick curled side locks, high rounded bun secured with an antique-gold hair comb with a red oval inset, standing and facing forward, commanding grounded idle pose, chin raised, shoulders back, right hand lowered beside her hip with long red nails, left arm concealed inside the hanging sleeve, fitted black bodice with red edging, ivory and coral-red cross-collar elder robes, sculpted antique-gold waist ornaments, enormous ivory fur-edged sleeves with pale-blue linings, two tall curling pink floral mantle panels rising behind her shoulders and covered in layered peony patterns, long ivory skirt panels edged with coral peonies, fitted black patterned underskirt, pale-blue hem, red-and-gold shoes, no wings, no feathers, no weapon, no aura, no halo, no floating ornaments, no spell effects
import tidaoFengImg from '../../../assets/npc/tidaoFeng.png';
import tidaoFengAngryPose from '../../../assets/npc/tidaoFeng-angry.png';
import tidaoFengLaughingPose from '../../../assets/npc/tidaoFeng-laughing.png';
import tidaoFengOfferingPose from '../../../assets/npc/tidaoFeng-offering.png';
import tidaoFengPointingPose from '../../../assets/npc/tidaoFeng-pointing.png';
import tidaoFengSadPose from '../../../assets/npc/tidaoFeng-sad.png';
import tidaoFengShoutingPose from '../../../assets/npc/tidaoFeng-shouting.png';
import tidaoFengSmilingPose from '../../../assets/npc/tidaoFeng-smiling.png';
import tidaoFengSmugPose from '../../../assets/npc/tidaoFeng-smug.png';
import tidaoFengStartledPose from '../../../assets/npc/tidaoFeng-startled.png';
import tidaoFengSternPose from '../../../assets/npc/tidaoFeng-stern.png';
import tidaoFengThoughtfulPose from '../../../assets/npc/tidaoFeng-thoughtful.png';
import portrait from '../../../assets/npc/tidaoFengPortrait.png';

import tidaoFengAngryImg from '../../../assets/npc/tidaoFengAngry.png';
import portraitAngry from '../../../assets/npc/tidaoFengAngryPortrait.png';

import tidaoFengCrazyImg from '../../../assets/npc/tidaoFengCrazy.png';
import portraitCrazy from '../../../assets/npc/tidaoFengCrazyPortrait.png';

import { Character } from '../../../types/character';
import { EventStep } from '../../../types/event';
import { flag, itemFlag } from '../../../util/flag';
import { yichanFavoured, yichanMarked } from '../../destinies/yichanMarked';
import { yichanCoreLeftAlone, yichanCoreTaken, yichanGivenToMo } from '../../flags/eventFlags';
import { yichanFormationCore } from '../../items/pillarShards/pc/sources/yichanFormationCore';
import { nineMountainSectName } from '../../locations/locationNames';
import { voidKeyIII } from '../../mysticalRegion/keys/voidKey';
import {
  tidaoFengAltarUnlocked,
  tidaoFengBadPath,
  tidaoFengBadPathMonth,
  tidaoFengFinalQuestAvailable,
} from '../../quests/questFlags';
import { tidaoFengName, corruptedTidaoFengName } from '../characterNames';
import { corruptVoidKeyIII } from '../../mysticalRegion/keys/voidKey';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { sustainedPlantation } from '../../techniques/blossom/3/sustainedPlantation';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { yichanSituationExplained } from '../moHaolang/interactions/yichanFormationCoreDialogue';
import { yichanFormationCoreGiven } from './tidaoFengFlags';
import { floweringSpores } from '../../techniques/blossom/spirit/floweringSpores';
import { infuseFlora } from '../../techniques/blossom/4/infuseFlora';
import { eternalGarden } from '../../techniques/blossom/spirit/eternalGarden';
import { serratedTransmutation } from '../../techniques/blossom/4/serratedTransmutation';
import { seedRampantRose } from '../../techniques/blossom/6/seedRampantRose';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { verdantSurge } from '../../techniques/blossom/6/verdantSurge';
import { viciousBloom } from '../../techniques/blossom/5/viciousBloom';
import tidaoFengOffensiveImageAsset from '../../../assets/npc/tidaoFeng-offensive.png';
import tidaoFengSupportImageAsset from '../../../assets/npc/tidaoFeng-support.png';
import tidaoFengHitImageAsset from '../../../assets/npc/tidaoFeng-hit.png';
import tidaoFengCrazyOffensiveImageAsset from '../../../assets/npc/tidaoFengCrazy-offensive.png';
import tidaoFengCrazyHitImageAsset from '../../../assets/npc/tidaoFengCrazy-hit.png';

const tidaoFengPoses = {
  angry: tidaoFengAngryPose,
  laughing: tidaoFengLaughingPose,
  offering: tidaoFengOfferingPose,
  pointing: tidaoFengPointingPose,
  sad: tidaoFengSadPose,
  shouting: tidaoFengShoutingPose,
  smiling: tidaoFengSmilingPose,
  smug: tidaoFengSmugPose,
  startled: tidaoFengStartledPose,
  stern: tidaoFengSternPose,
  thoughtful: tidaoFengThoughtfulPose,
};

const tidaoFengBreakthroughMonth = 'tidaoFengBreakthroughMonth';
const keyQuestStarted =
  '(earlyMysticalRegionTidaoFengMeetEventStarted == 1 || postQiCondensationBreakthroughEventStarted == 1)';

const coreInBag = `${itemFlag(yichanFormationCore.name)} > 0`;
export const coreInStorage = `storage_${itemFlag(yichanFormationCore.name)} > 0`;

// Both voluntary handovers and the sect confrontation start the same breakthrough.
export const tidaoFengStartsBreakthrough: EventStep[] = [
  {
    kind: 'flag',
    flag: yichanFormationCoreGiven,
    value: '1',
    global: true,
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: 'sectRank_elder == 1',
        children: [
          {
            kind: 'speech',
            character: tidaoFengName,
            pose: 'smiling',
            text: `"Finally!" She turns the core over in her hands. "You made Elder before you got round to paying your master back. Thank you, disciple."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: tidaoFengName,
            pose: 'smiling',
            text: `"Oh finally, finally! I've waited for so long!" She gasps, caressing the core gently. Looking up at you, she smiles. "Thank you, disciple. You've exceeded every expectation I had for you. With the rate you're advancing, I suspect it won't be long before I will be welcoming you as a fellow sect Elder."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'flag',
    flag: tidaoFengBreakthroughMonth,
    value: 'month',
    global: true,
  },
  {
    kind: 'analytics',
    type: 'progression',
    eventName: 'tidaoFengYichanCoreGiven',
  },
  {
    kind: 'speech',
    character: tidaoFengName,
    text: `"Now, I have a breakthrough to attend to."`,
  },
  {
    kind: 'clearCharacter',
  },
  {
    kind: 'updateCharacterDefinition',
    character: tidaoFengName,
  },
  {
    kind: 'text',
    text: 'With that, she hops onto her flying sword and soars away.',
  },
];

export const tidaoFengAcceptsCore: EventStep[] = [
  {
    kind: 'removeItem',
    item: {
      name: yichanFormationCore.name,
    },
    amount: '1',
  },
  ...tidaoFengStartsBreakthrough,
];

export const tidaoFengDismissesDisciple: EventStep[] = [
  {
    kind: 'flag',
    flag: tidaoFengBadPath,
    value: '1',
    global: true,
  },
  {
    kind: 'flag',
    flag: tidaoFengBadPathMonth,
    value: 'month',
    global: true,
  },
  {
    kind: 'updateCharacterDefinition',
    character: tidaoFengName,
  },
  {
    kind: 'speech',
    character: tidaoFengName,
    pose: 'stern',
    text: `"We are done, you and I. You are worthless to me now. Get out of my sight."`,
  },
];

export const tidaoFeng: Character = {
  battleLoadout: {
    martial: nourishingPetals,
    special: seedbed,
    utility: guardingBreath,
    finisher: returningSpring,
    lifesaving: lastBreath,
  },
  gender: 'female',
  name: tidaoFengName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'elder',
    rankProgression: 'fixed',
    elderSeat: 5,
    statusConditions: [
      { condition: `${tidaoFengFinalQuestAvailable} == 1`, status: 'departed' },
    ],
  },
  bio: 'A powerful woman, who holds the exalted title of Fifth Elder of the Nine Mountain Sect. Blossoms constantly swirl around her, so naturally they are almost extensions of her own limbs. Driven by a voracious hunger to advance, she will seek out any opportunity to break through, and is willing to sacrifice anyone or anything to do it. As the person to bring the player to the sect, she is connected to the player, but if this is a positive or a negative thing is yet to be determined.',
  image: tidaoFengImg,
  poses: tidaoFengPoses,
  portrait: portrait,
  hitImage: { image: tidaoFengHitImageAsset, scale: 1.052 },
  supportImage: { image: tidaoFengSupportImageAsset, scale: 1 },
  offensiveImage: { image: tidaoFengOffensiveImageAsset, scale: 1 },
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'smiling',
              text: `"Keep working hard and advancing. Go see the First Elder if you wish to excel. That is the only advice I can give you for now."`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              text: `"When you break through, I will find you."`,
            },
          ],
        },
        {
          condition: 'realm >= meridianOpening',
          event: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'smiling',
              text: `"Keep working hard and advancing. The depths of the Yinying Mine will test you, and hone your skills to the heights needed to succeed in the Mystical Region."`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              text: `"When you break through to <rlm>Qi Condensation</rlm>, I will find you."`,
            },
          ],
        },
        {
          condition: keyQuestStarted,
          event: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'pointing',
              text: `"Go north to the Tomb of Lu Bu Lin and use the key I gave you to enter a Mystical Region. You must bring me the item within."`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              text: `"Now, go."`,
            },
          ],
        },
        {
          condition: `${keyQuestStarted} && ${itemFlag(corruptVoidKeyIII.name)} == 0 && storage_${itemFlag(corruptVoidKeyIII.name)} == 0 && ${flag(yichanMarked.name)} == 0 && ${yichanSituationExplained} == 0 && ${flag(yichanFavoured.name)} == 0`,
          event: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'stern',
              text: `"You have failed the Region and lost the key, I take it? Well, bring me a <itm>${voidKeyIII.name}</itm> and I will twist it into another."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Here you go"`,
                  condition: {
                    kind: 'item',
                    item: {
                      name: voidKeyIII.name,
                    },
                    amount: 1,
                  },
                  children: [
                    {
                      kind: 'removeItem',
                      item: {
                        name: voidKeyIII.name,
                      },
                      amount: '1',
                    },
                    { kind: 'pose', character: tidaoFengName, pose: 'thoughtful' },
                    {
                      kind: 'text',
                      text: 'She takes the key from you before waving her hand over it. Then, the full might of her qi slams down, driving the air from your lungs with its intensity.',
                    },
                    {
                      kind: 'text',
                      text: 'Then, as quickly as it arrived, it ends.',
                    },
                    {
                      kind: 'speech',
                      character: tidaoFengName,
                      pose: 'offering',
                      text: `"Here, the key has been prepared to allow you access to the Region between the Regions."`,
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: corruptVoidKeyIII.name,
                      },
                      amount: '1',
                    },
                  ],
                },
                {
                  text: `"I don't have one"`,
                  children: [
                    {
                      kind: 'speech',
                      character: tidaoFengName,
                      pose: 'stern',
                      text: `"Then, return when you do. They normally sell them in the market around the tomb itself, but purchasing it is on you."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              text: `"Now, go."`,
            },
          ],
        },
        {
          condition: `${coreInBag} && ${yichanFormationCoreGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'text',
              text: 'As you approach Tidao Feng, she looks up at you, eyes shining with barely disguised greed.',
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'startled',
              text: `"You have it! That power I sense on you can mean nothing else. Hand it over."`,
            },
            ...tidaoFengAcceptsCore,
          ],
        },
        {
          // Broke through before finishing her task. She opens with the tirade
          // either way, then checks: a player carrying the core can still put it
          // in her hands, and only an empty-handed one loses her.
          condition: `realm > qiCondensation && ${yichanFormationCoreGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'text',
              text: 'As you approach Tidao Feng, she looks up at you with eyes that instantly blaze with fury.',
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'angry',
              text: `"Y-you broke through, without completing my task!? You stupid ungrateful child! After everything I've done for you, you dare to defy me!?"`,
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: coreInBag,
                  children: [
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `Take the core out and hold it up between you.`,
                          children: [],
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `The star inside the core lights the underside of her face, and she stops with her mouth still open.`,
                    },
                    {
                      kind: 'speech',
                      character: tidaoFengName,
                      pose: 'offering',
                      text: `"You had it." Her hand is out before the rest of her catches up. "Give it here. Give it here!"`,
                    },
                    ...tidaoFengAcceptsCore,
                  ],
                },
                {
                  condition: '1',
                  children: tidaoFengDismissesDisciple,
                },
              ],
            },
          ],
        },
        {
          // Carrying the core in storage rather than on their person. This sits
          // after the tirade so she sends them to fetch it instead of writing
          // them off, and they come back to the hand-over above.
          condition: `${keyQuestStarted} && ${yichanFormationCoreGiven} == 0 && ${coreInStorage}`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'offering',
              text: `"Where is it?" Her hand comes out flat. "Don't tell me you've left it sitting in a storeroom. Go and get it. Now."`,
            },
          ],
        },
        {
          // Left the orb in the formation. She has no failure to twist another
          // key for here, so reporting it is what ends her arc for this player.
          condition: `${yichanCoreLeftAlone} == 1 && ${yichanCoreTaken} == 0 && ${yichanFormationCoreGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'text',
              text: `Tidao Feng is waiting with both hands already out, palms up. Her blossoms come off her sleeves in a rush, go around you once, and drop to the ground.`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'offering',
              text: `"Well? Where is it?" Her hands stay out between you. "Give it here."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I left it in the formation."`,
                  children: [
                    {
                      kind: 'speech',
                      character: tidaoFengName,
                      pose: 'startled',
                      text: `"You left it. Left it where?"`,
                    },
                  ],
                },
                {
                  text: `"It was holding a formation together. I left it there."`,
                  children: [
                    {
                      kind: 'speech',
                      character: tidaoFengName,
                      pose: 'stern',
                      text: `"A formation. Explain that."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'text',
              text: `You tell her what sits past the portal, and how far the golden lines run, and how many cores are seated along them. Then you tell her you stepped back from the orb and walked out.`,
            },
            { kind: 'pose', character: tidaoFengName, pose: 'thoughtful' },
            {
              kind: 'text',
              text: `Her hands are still out when you finish. Then they close.`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'startled',
              text: `"You walked out." She says it quietly. "No. No, you didn't."`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'angry',
              text: `"I've been stuck at this wall since before you were born!" The air thickens until you can barely draw breath. "Do you have any idea what you've just cost me!?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Taking it would have broken the formation."`,
                  children: [
                    {
                      kind: 'speech',
                      character: tidaoFengName,
                      pose: 'shouting',
                      text: `"Then it breaks! What do I care what an old tomb does once I'm past it?"`,
                    },
                  ],
                },
                {
                  text: `"I was warned about that formation before I went in."`,
                  children: [
                    {
                      kind: 'speech',
                      character: tidaoFengName,
                      pose: 'smug',
                      text: `"Warned. By who, some drifter with a theory?" She waves it away. "And you believed them over me."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'angry',
              text: `"I put a key in your hand. I promised you a hundred more, as many as it took, because I thought you might fail." Her nails stop a finger's width from your eye. "You didn't fail. I could have forgiven failing."`,
            },
            {
              kind: 'flag',
              flag: tidaoFengBadPath,
              value: '1',
              global: true,
            },
            {
              kind: 'flag',
              flag: tidaoFengBadPathMonth,
              value: 'month',
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'tidaoFengYichanCoreRefused',
            },
            {
              kind: 'updateCharacterDefinition',
              character: tidaoFengName,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'stern',
              text: `"Then we're finished." The weight comes off your chest all at once. "I found you. I brought you here. Everything you've got, you got from me, and you've just thrown it away. Get out of my sight."`,
            },
            {
              kind: 'text',
              text: `She turns and goes. The fallen blossoms come up off the ground and follow her, and two or three catch on your sleeve and hang there.`,
            },
          ],
        },
        {
          // Took the orb, then handed it to Mo Haolang. She senses the loss the
          // moment the player comes back within reach of her.
          condition: `${yichanGivenToMo} == 1 && ${yichanFormationCoreGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'text',
              text: `Tidao Feng crosses the ground to you at a near run, her blossoms trailing behind her in a ragged line. She stops close enough that you can smell the sweetness coming off her sleeves.`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'offering',
              text: `"I felt the Region close from here." She holds out both hands. "Give it to me."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I gave it to someone else."`,
                  children: [],
                },
                {
                  text: `"It's gone. That's all you're getting from me."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'startled',
              text: `"Gone." Her hands drop. "Gone where? To who?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Keep the name to yourself.`,
                  children: [],
                },
              ],
            },
            {
              kind: 'text',
              text: `Her hand closes on your collar and lifts, and your heels leave the ground.`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'angry',
              text: `"A name!" She shakes you once, hard enough to snap your teeth together. "My key! My orders! Who was it!?"`,
            },
            {
              kind: 'text',
              text: `Her fingers open and you drop. The blossoms keep circling the pair of you, close and fast, and one of them opens a cut along your cheek as it goes past.`,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'stern',
              text: `"You stupid, stupid child." She says it quietly now. "I picked you out. Out of all of them, I picked you."`,
            },
            {
              kind: 'flag',
              flag: tidaoFengBadPath,
              value: '1',
              global: true,
            },
            {
              kind: 'flag',
              flag: tidaoFengBadPathMonth,
              value: 'month',
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'tidaoFengYichanCoreLost',
            },
            {
              kind: 'updateCharacterDefinition',
              character: tidaoFengName,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'stern',
              text: `"Keep your silence, and keep your friend. I'll find another way up without you, and you'll hear about it when I do."`,
            },
            {
              kind: 'text',
              text: `The blossoms come in around her, thicken until you lose sight of her inside them, then scatter across the ground and lie still.`,
            },
          ],
        },
      ],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'wander',
          condition: '1',
          route: [
            {
              location: nineMountainSectName,
              duration: { min: 3, max: 8 },
            },
            {
              location: '',
              duration: { min: 2, max: 8 },
            },
          ],
        },
      ],
    },
    {
      kind: 'neutral',
      condition: `${yichanFormationCoreGiven} == 1`,
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: '',
        },
      ],
    },
    {
      kind: 'neutral',
      condition: `${yichanFormationCoreGiven} == 1 && (month - ${tidaoFengBreakthroughMonth}) > 12`,
      realm: 'lifeFlourishing',
      realmProgress: 'Early',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'smiling',
              text: `"Keep working hard and advance."`,
            },
          ],
        },
        {
          condition: `${tidaoFengAltarUnlocked} == 0 && realm == coreFormation`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'shouting',
              text: `"Disciple! Come, come, I have something for you, now that you have reached <rlm>Core Formation</rlm>. Never say that Tidao Feng is not generous to those that help her. Your aid was invaluable in acquiring the final component to allow me to breakthrough, and so I will grant you this in return."`,
            },
            {
              kind: 'text',
              text: 'She leads you through the sect, into a secluded courtyard before a large door. A large sealing formation blocks entrance to the building itself, a complex piece that pulses with enough qi to make your eyes water. Tidao Feng steps forward, pulling a small plate from her robes and presses it to the formation. A click resounds throughout the air, and the door cracks open.',
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              text: `"These are small <loc>Compression Altars</loc>, with just enough qi to allow a single person to use it. When I was a disciple, my master gave this key to me to allow me to advance faster. Now, I give it to you. You'll find one here, and in the branch in Shen Henda city."`,
            },
            {
              kind: 'flag',
              flag: tidaoFengAltarUnlocked,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'smiling',
              text: `"Make good use of this gift, disciple. I expect great things from you."`,
            },
          ],
        },
        //New talk interaction when you make it to PC, surprised you caught up so quickly, she then starts pondering and wants to use you again, after you complete a few fetch quests for her, it sets a flag and unlocks a new character definition to make her a companion
      ],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'wander',
          condition: '1',
          route: [
            {
              location: nineMountainSectName,
              duration: { min: 3, max: 8 },
            },
            {
              location: '',
              duration: { min: 2, max: 8 },
            },
          ],
        },
      ],
    },
    {
      kind: 'neutral',
      condition: `${tidaoFengBadPath} == 1`,
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'stern',
              text: `"You've proven yourself unworthy of my attention. I have nothing to say to you."`,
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
          location: '',
        },
      ],
    },
    {
      kind: 'neutral',
      condition: `${tidaoFengFinalQuestAvailable} == 1`,
      realm: 'lifeFlourishing',
      realmProgress: 'Early',
      stats: [],
      talkInteraction: [],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: '',
        },
      ],
    },
    //new character definition that is unlocked after completing fetch quests on her good path
  ],
  condition: '1',
  imageOverride: [
    {
      condition: `${tidaoFengBadPath} == 1`,
      image: tidaoFengAngryImg,
      poses: tidaoFengPoses,
      portrait: portraitAngry,
    },
  ],
};

export const corruptedTidaoFeng: Character = {
  gender: 'female',
  name: corruptedTidaoFengName,
  allegiance: '',
  bio: 'Once the Fifth Elder of the Nine Mountain Sect, Tidao Feng has fallen completely to demonic cultivation. Her desperate pursuit of power has corrupted her beyond recognition, transforming her beautiful blossom techniques into horrifying instruments of soul consumption.',
  image: tidaoFengCrazyImg,
  portrait: portraitCrazy,
  offensiveImage: { image: tidaoFengCrazyOffensiveImageAsset, scale: 1.1201 },
  hitImage: { image: tidaoFengCrazyHitImageAsset, scale: 1 },
  definitions: [
    {
      kind: 'enemy',
      condition: '1',
      realm: 'lifeFlourishing',
      realmProgress: 'Early',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'medium',
            battleLength: 'verylong',
            qiDroplets: 13,
            stances: [
              {
                name: 'setup',
                techniques: [
                  floweringSurge,
                  floweringSpores,
                  sustainedPlantation,
                  eternalGarden,
                  serratedTransmutation,
                  seedRampantRose,
                  seedRazorRose,
                  seedIronRose,
                ],
              },
              {
                name: 'attack1',
                techniques: [
                  seedRampantRose,
                  seedFragrantRose,
                  seedRazorRose,
                  seedIronRose,
                  infuseFlora,
                  verdantSurge,
                  viciousBloom,
                  viciousBloom,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack1',
              },
            ],
            rotationOverrides: [
              {
                kind: 'single',
                stance: 'setup',
                condition: '1',
              },
            ],
            drops: [],
          },
        },
      ],
      attackEvent: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: '',
        },
      ],
    },
  ],
  condition: tidaoFengFinalQuestAvailable,
};
