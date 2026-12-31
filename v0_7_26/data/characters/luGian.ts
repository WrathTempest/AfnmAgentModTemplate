import type { CharacterDefinition } from '../../types/character';
import { skyfallBowPlus } from '../items/artefacts/skyfallBow';
import { vitalPlatePlusIII } from '../items/clothing/vitalPlate';
import { shieldTalismanSMap } from '../items/talisman/shieldTalisman';
import { gatherClouds } from '../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../techniques/cloud/1/lightningStrike';
import { thunderClap } from '../techniques/cloud/1/thunderClap';
import { flashStorm } from '../techniques/cloud/3/flashStorm';
import { megavolt } from '../techniques/cloud/3/megavolt';
import { frostShard } from '../battleArts/cloud/hoarfrost/frostShard';
import { snapFreeze } from '../battleArts/cloud/hoarfrost/specials/snapFreeze';
import { disruptingThrow } from '../battleArts/none/utility/disruptingThrow';
import { whiteout } from '../battleArts/cloud/finisher/whiteout';
import { desperateEvasion } from '../battleArts/none/lifesaving/desperateEvasion';
// Art prompt: 1man, male character, solo, only one person, adult xianxia official, full body, natural adult proportions, fair skin, narrow calculating eyes, thin moustache and pointed black beard, black hair tied in a compact high topknot beneath a small bronze ornament, standing facing slightly right, contained grounded idle pose with both hands folded together at the lower chest, long slate-grey cross-collar robe with broad charcoal sleeves, pale-grey inner garment, muted bronze patterned shoulder panels, broad dark belt with a round bronze seal and narrow faded-red cords, long split robe over dark trousers, brown cloth shoes
import luGianImg from '../../assets/npc/luGian.png';
import luGianOfferingPose from '../../assets/npc/luGian-offering.png';
import luGianShoutingPose from '../../assets/npc/luGian-shouting.png';
import luGianSmugPose from '../../assets/npc/luGian-smug.png';
import luGianStartledPose from '../../assets/npc/luGian-startled.png';
import luGianSternPose from '../../assets/npc/luGian-stern.png';
import portrait from '../../assets/npc/luGianPortrait.png';
import { Character } from '../../types/character';
import { nineMountainSectName } from '../locations/locationNames';
import { tutorialComplete } from '../quests/questFlags';
import { luGianName } from './characterNames';

export const luGianReturnToSectTutorial = 'luGianReturnToSectTutorial';

const luGianStats = (stage: 'Middle' | 'Late'): CharacterDefinition['stats'] => [
  {
    condition: '1',
    stats: {
      difficulty: 'veryhard',
      statMultipliers: stage === 'Middle' ? { hp: 1.5, power: 1.2 } : { hp: 4, power: 4 },
      battleLength: 'long',
      craftingTraining: stage === 'Middle' ? 0.7 : 1.5,
      affinities: { cloud: stage === 'Middle' ? 80 : 120 },
      clothing: { name: vitalPlatePlusIII.name },
      talismans: [{ name: shieldTalismanSMap.qiCondensation.name }],
      artefacts: [{ name: skyfallBowPlus.name }],
      stances: [
        {
          name: 'charge',
          techniques: [gatherClouds, thunderClap, lightningStrike, gatherClouds, megavolt],
        },
        {
          name: 'storm',
          techniques: [flashStorm, thunderClap, lightningStrike, gatherClouds, megavolt],
        },
      ],
      stanceRotation: [
        { kind: 'single', stance: 'charge' },
        { kind: 'single', stance: 'storm' },
      ],
      rotationOverrides: [],
      drops: [],
    },
  },
];

export const luGian: Character = {
  battleLoadout: {
    martial: frostShard,
    special: snapFreeze,
    utility: disruptingThrow,
    finisher: whiteout,
    lifesaving: desperateEvasion,
  },
  gender: 'male',
  name: luGianName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'innerDisciple',
    rankProgression: 'simulated',
  },
  bio: 'A powerful inner disciple of the Nine Mountain Sect, and a member of the prestigious House Gian that hails from Shen Henda City. Arrogant and abrasive, and thoroughly hostile to the player, only putting on even the faintest air of approval due to the orders of Tidao Feng. He, along with the rest of his family, believe the sect should focus on only developing those from the noble families, and that nameless cultivators like the player are an insult to its legacy.',
  image: luGianImg,
  poses: {
    offering: luGianOfferingPose,
    shouting: luGianShoutingPose,
    smug: luGianSmugPose,
    startled: luGianStartledPose,
    stern: luGianSternPose,
  },
  portrait: portrait,
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Middle',
      stats: luGianStats('Middle'),
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'rankReactiveDialogue',
              playerAbove: [
                {
                  kind: 'speech',
                  character: luGianName,
                  text: `Lu Gian does not look up. "Senior, go bother someone else. I am busy, and I have no reason to explain myself to you."`,
                },
              ],
              playerEqual: [
                {
                  kind: 'speech',
                  character: luGianName,
                  pose: 'smug',
                  text: `Lu Gian does not look up. "Go bother someone else. I'm busy."`,
                },
              ],
              playerBelow: [
                {
                  kind: 'speech',
                  character: luGianName,
                  text: `Lu Gian does not look up. "Junior disciple, go bother someone else. I'm busy."`,
                },
              ],
            },
          ],
        },
      ],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: `${tutorialComplete} == 0`,
          location: nineMountainSectName,
        },
        {
          kind: 'wander',
          condition: tutorialComplete,
          route: [
            {
              location: '',
              duration: { min: 3, max: 6 },
            },
            {
              location: nineMountainSectName,
              duration: { min: 1, max: 4 },
            },
          ],
        },
      ],
    },
    {
      kind: 'neutral',
      condition: 'realm >= meridianOpening',
      realm: 'qiCondensation',
      realmProgress: 'Late',
      stats: luGianStats('Late'),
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
                          character: luGianName,
                          pose: 'startled',
                          text: `Lu Gian opens his mouth, closes it, and brings one fist to his chest. "Senior {surname}." His hand drops. "I have work to finish."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: luGianName,
                          pose: 'stern',
                          text: `Lu Gian folds his arms. "We have the same rank, not the same authority over one another. State your business, and make it quick."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: luGianName,
                          pose: 'stern',
                          text: `Lu Gian folds his arms. "Junior disciple, state your business. I have work to finish, and I will not stand here to be lectured."`,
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
                          character: luGianName,
                          text: `Lu Gian does not look up. "Senior, go bother someone else. I am busy, and I have no reason to explain myself to you."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: luGianName,
                          pose: 'smug',
                          text: `Lu Gian does not look up. "Go bother someone else. I'm busy."`,
                        },
                      ],
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: luGianName,
                          text: `Lu Gian does not look up. "Junior disciple, go bother someone else. I'm busy."`,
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
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'wander',
          condition: '1',
          route: [
            {
              location: '',
              duration: { min: 3, max: 6 },
            },
            {
              location: nineMountainSectName,
              duration: { min: 1, max: 4 },
            },
          ],
        },
      ],
    },
  ],
};
