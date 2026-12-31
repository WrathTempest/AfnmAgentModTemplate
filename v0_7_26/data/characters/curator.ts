import { hammerOrder } from '../battleArts/weapon/puppetWrits/hammerOrder';
import { bastionCommand } from '../battleArts/weapon/puppetWrits/specials/bastionCommand';
import { guardingBreath } from '../battleArts/none/utility/guardingBreath';
import { adamantShell } from '../battleArts/weapon/finisher/adamantShell';
import { lastBreath } from '../battleArts/none/lifesaving/lastBreath';
import { tr } from '../../util/translation';
import { Character } from '../../types/character';

// Art prompt: 1man, male character, solo, only one person, elderly xianxia vault curator, full body, natural elderly proportions, fair lined skin, heavy white eyebrows, sharp suspicious eyes, swept-back white hair in a high knot, very long white moustache and pointed beard, standing facing slightly right, grounded idle pose with the left hand held near the belt and the right palm extended outward at waist height, white cross-collar inner robe, long golden-ochre sleeveless outer coat, enormous white hanging sleeves, raised antique-gold brocade shoulder panels, broad golden belt with a large round gold seal, pale split skirt panels over dark trousers, black cloth shoes
import curatorImg from '../../assets/npc/curator.png';
import curatorBowingPose from '../../assets/npc/curator-bowing.png';
import curatorExaminingPose from '../../assets/npc/curator-examining.png';
import curatorOfferingPose from '../../assets/npc/curator-offering.png';
import curatorPointingPose from '../../assets/npc/curator-pointing.png';
import curatorSeriousPose from '../../assets/npc/curator-serious.png';
import curatorSmilingPose from '../../assets/npc/curator-smiling.png';
import curatorStartledPose from '../../assets/npc/curator-startled.png';
import curatorWearyPose from '../../assets/npc/curator-weary.png';
import { crystalShoreName, nineMountainSectName } from '../locations/locationNames';
import { Group } from '@mui/icons-material';
import { flag } from '../../util/flag';
import { nineMountainSectExaltedFlag } from '../events/exaltedTrigger/exaltedflags';
import { dharmaProtector } from './nineMountain/dharmaProtector/sectDharmaProtector';
import { curatorName, sixthElderName } from './characterNames';
import portraitAsset from '../../assets/npc/curatorPortrait.png';
import { curatorForgingGuidanceUnlocked } from '../flags/unlockFlags';
import { firstElderName } from './firstElder';
import { peersMet } from '../quests/questFlags';
import { trialsPassed } from '../quests/trialsOfWorthinessQuest';

export const curatorUnlocked = 'curatorUnlocked';

export const curator: Character = {
  battleLoadout: {
    martial: hammerOrder,
    special: bastionCommand,
    utility: guardingBreath,
    finisher: adamantShell,
    lifesaving: lastBreath,
  },
  gender: 'male',
  name: curatorName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'coreDisciple',
    rankProgression: 'fixed',
    position: 'Vault Curator',
  },
  bio: "The curator of the Nine Mountain Sect treasure vault. Unfathomably old, he has worked in his role for years beyond counting, diligently controlling the sect's coffers and treasures. Young disciples often try to manipulate or steal more resources than they deserve, but the curator is there to shut them down every time.",
  image: curatorImg,
  poses: {
    bowing: curatorBowingPose,
    examining: curatorExaminingPose,
    offering: curatorOfferingPose,
    pointing: curatorPointingPose,
    serious: curatorSeriousPose,
    smiling: curatorSmilingPose,
    startled: curatorStartledPose,
    weary: curatorWearyPose,
  },
  portrait: portraitAsset,
  condition: curatorUnlocked,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Late',
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'rankReactiveDialogue',
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          text: `He sets his ledger aside without hurry. "Senior {forename}. How may I serve you today?"`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          text: `He sets his ledger aside without hurry. "Core Disciple {forename}. How may I serve you today?"`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          text: `He sets his ledger aside without hurry. "Junior disciple. How may I serve you today?"`,
                        },
                      ],
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'rankReactiveDialogue',
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          text: `"Senior {forename}. How can I help?"`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          text: `"Core Disciple {forename}. How can I help?"`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          text: `"Junior disciple. How can I help?"`,
                        },
                      ],
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'rankReactiveDialogue',
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          text: `"Senior {forename}. How can I help?"`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          pose: 'smiling',
                          text: `"Good day, disciple. How can I help?"`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: curatorName,
                          pose: 'smiling',
                          text: `"Good day, junior disciple. How can I help?"`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Can I get more resources?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'weary',
                      text: `The curator shakes his head. "I can't bend the rules for anyone. You'll have to wait for the Resource Distribution in the 6th month, just like everyone else."`,
                    },
                  ],
                },
                {
                  text: tr('"{char_firstElder} sent me for breakthrough advice"', {
                    char_firstElder: firstElderName,
                  }),
                  showCondition: `${curatorForgingGuidanceUnlocked} != 1 && realm == bodyForging && ${trialsPassed} == 1`,
                  children: [
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'startled',
                      text: `"Hmmm, so you've already managed to meet with the First Elder. I had many sect brothers and sisters trapped forever behind those trials, and you completed them so quickly. Impressive."`,
                    },
                    {
                      kind: 'speech',
                      character: curatorName,
                      text: `"Since he's sent you here, you must have learned a bit about forging your body for your breakthrough. I, of course, will heed his request to assist you, but first I need you to do something for me. A small task to as promising a disciple as you."`,
                    },
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'serious',
                      text: tr(
                        `"This is a rather personal request, so don't go spreading it about. What I need you to do is head south to the {loc_crystalShore} and pickup a package for me. Its a gift I had prepared for Elder {char_sixthElder}."`,
                        { loc_crystalShore: crystalShoreName, char_sixthElder: sixthElderName },
                      ),
                    },
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'serious',
                      text: `"She and I... well, nevermind all that. I've been busy and couldn't get it myself. Perhaps she knew about it <i>herself</i>, and thats why my workload has increased recently... Either way, do this for me and I'll teach you how to achieve my <info>Void Dantian</info>."`,
                    },
                    {
                      kind: 'flag',
                      flag: peersMet,
                      value: `${peersMet} + 1`,
                      global: true,
                    },
                    {
                      kind: 'flag',
                      flag: curatorForgingGuidanceUnlocked,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'speech',
                      character: curatorName,
                      text: `"And if you could, be quick about it? Stay any longer and the line forming behind you will wrap the sect." He says gesturing the to the waiting disciples behind you.`,
                    },
                  ],
                },
                {
                  text: `"Nothing for now"`,
                  children: [
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'weary',
                      text: `"In that case, I will return to my duties."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
      shopInteraction: [],
      stats: [],
      encounters: [],
      customInteractions: [
        {
          condition: `(${flag(nineMountainSectName)} >= 25) && ${nineMountainSectExaltedFlag} == 1`,
          name: `Hire Dharma Protector`,
          tooltip: `Spend sect favour to hire a sect dharma protector`,
          icon: Group,
          interaction: {
            condition: `1`,
            event: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `following_${flag(dharmaProtector.name)} == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: curatorName,
                        text: `"The protector is already traveling with you. Their contract is still active, so I cannot issue another."`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: curatorName,
                        pose: 'smiling',
                        text: `"Here to request a dharma protector? Do you need to be reminded of the rules?"`,
                      },
                      {
                        kind: 'choice',
                        choices: [
                          {
                            text: `"Yes."`,
                            children: [
                              {
                                kind: 'speech',
                                character: curatorName,
                                text: `"For a set cost, you may temporarily request a dharma protector to accompany you. They will lend you aid in battle and travel at your side."`,
                              },
                            ],
                          },
                          {
                            text: `"No."`,
                            children: [],
                          },
                        ],
                      },
                      {
                        kind: 'speech',
                        character: curatorName,
                        pose: 'serious',
                        text: `"A dharma protector is available for hire."`,
                      },
                      {
                        kind: 'choice',
                        choices: [
                          {
                            text: `Hire a Dharma Protector`,
                            condition: {
                              kind: 'favour',
                              amount: 7500,
                            },
                            children: [
                              {
                                kind: 'setMultiCharacter',
                                left: [curatorName],
                                right: [dharmaProtector.name],
                              },
                              {
                                kind: 'speech',
                                character: curatorName,
                                text: `"A dharma protector? Understood, I'll have them arrive immediately."`,
                              },
                              {
                                kind: 'addFollower',
                                character: dharmaProtector.name,
                                followDef: dharmaProtector.followInteraction,
                              },
                              {
                                kind: 'favour',
                                amount: `-7500`,
                              },
                              {
                                kind: 'speech',
                                character: dharmaProtector.name,
                                pose: 'bowing',
                                text: `"I'll do my utmost to ensure your safety."`,
                              },
                              {
                                kind: 'speech',
                                character: curatorName,
                                pose: 'smiling',
                                text: `"Alright, contract established. Be on your way now."`,
                              },
                            ],
                          },
                          {
                            text: '"Never mind."',
                            children: [
                              {
                                kind: 'speech',
                                character: curatorName,
                                pose: 'weary',
                                text: `"In that case, I will return to my duties."`,
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
      ],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: nineMountainSectName,
        },
      ],
    },
  ],
};
