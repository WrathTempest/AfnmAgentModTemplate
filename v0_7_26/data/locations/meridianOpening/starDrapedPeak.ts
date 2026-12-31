import { GameLocation } from '../../../types/location';
import { starDrapedPeakName } from '../locationNames';

import icon from '../../../assets/locations/icon/starDrapedPeak.png';
import bg from '../../../assets/locations/bg/starDrapedPeak.png';
import { fuyun } from '../../monsters/meridianOpening/fuyun';
import { quijian } from '../../monsters/meridianOpening/quijian';
import { xingKuilei } from '../../monsters/meridianOpening/xingKuilei';
import { starDrapedPeakTeamUp } from '../../events/teamUpEvents/starDrapedPeakTeamUp';
import { alpha } from '../../../util/alphaBuff';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
export const starDrapedPeak: GameLocation = {
  name: starDrapedPeakName,
  battleArena: 'starstone',
  description:
    'Up here the land touches the heavens, only blackness and stars stretching out around in all directions. The spirit beasts that inhabit this towering peak are twisted by the power radiating from above, empowering them to the very pinnacle of their natural realm.',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  image: bg,
  icon: icon,
  screenEffect: 'sparkle',
  music: 'Ascending',
  ambience: 'Space',
  size: 'normal',
  position: { x: 3533, y: -1160 },
  unlocks: [],
  events: [
    starDrapedPeakTeamUp,
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'starDrapedPeakStarCollectorEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You crest a low rise on the summit and find a wide formation cut into the bare rock, a cultivator's pad where the early climbers sat to draw concentrated celestial qi down through the carving and into themselves at the height of the night. A faint thread of starlight still trails down out of the sky into the central well, but the carving sits cold around it and the channels have filled with grit and dust.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Step around the formation.',
              children: [
                {
                  kind: 'text',
                  text: 'You walk the rim and leave the collector dark behind you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Wake the collector.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch at the centre and brush dust out of the channels around the source.',
                },
                // Vague concept: one strong central source feeds a
                // pre-placed splitThree at the centre. Three branches
                // run out to three corner absorbers of different
                // thresholds, each branch with its own dedicated boost
                // cells. The player decides which branches to invest
                // multiplications into, since the high-threshold branch
                // needs the most boost.
                // Numbers below are placeholders for the user to tune.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'starCollector',
                  displayName: 'Starlight Collector',
                  layout: `     
  .    #  o9 # .
  #    .  .  . #
  o9:< .  X  . .
  .    .  .  . .
  .    .  .  . .
  .    s9 .  . .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'multiplyForward', count: 3 },
                      { nodeId: 'enhanceLeft', count: 3 },
                      { nodeId: 'enhanceRight', count: 3 },
                      { nodeId: 'addOne', count: 5 },
                      { nodeId: 'forkLeft', count: 3 },
                      { nodeId: 'forkRight', count: 3 },
                      { nodeId: 'pivotHalve', count: 3 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'o9', minActivated: 2 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the air go still as the carving wakes around you and a wide column of starlight draws down into the central well, pressing against your scalp and shoulders. The rock under your knees warms with it, and the qi runs into you in a clean steady flow that holds for a long quiet stretch before the column thins back to a thread.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('meridianOpening', 'Late')),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel the carving flicker out under your hands before the column can hold, and the trail of starlight thins back into the sky. You stand and let the wind take you along the summit.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'starDrapedPeakConvergenceEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'Your qi sense catches a difference in one section of the peak. Not the steady ambient radiation of the altitude, but a gathered intensity, the kind that builds when qi concentrates at a fixed point. The stars directly overhead are slightly brighter there. Three beasts have already found it, crowded around the convergence point, absorbing whatever it is releasing.',
        },
        {
          kind: 'text',
          text: 'The window will not stay open long.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Observe from a distance',
              children: [
                {
                  kind: 'text',
                  text: 'You watch from a distance as the beasts hold the convergence point. The intensity fades after a time, the window closed.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Claim the convergence',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(fuyun), alpha(quijian), alpha(quijian)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beasts fall before you and the convergence is yours. Stepping into it, the concentrated celestial qi moves through your meridians in a clean, precise flood, different from the rough ambient energy of the altitude.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('meridianOpening', 'Late') * 0.65),
                    },
                    {
                      kind: 'text',
                      text: 'As it fills you to bursting, you allow some excess to flow into a handful of half-spent spirit stones, revitalizing them with the concentrated celestial qi.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1500, 'meridianOpening', 'Late'),
                    },
                    {
                      kind: 'text',
                      text: 'Qi full and enriched, you leave the convergence point, feeling the power of the stars within you.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'They drive you back from the convergence point. You watch it fade from a distance.',
                    },
                    {
                      kind: 'exit',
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
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: fuyun,
      intro: [
        {
          kind: 'text',
          text: 'Reverberating pulses of air break the silence of the peak as a hulking shape floats down out of the blackness. Rocks float in the air around it, periodically lancing into the ground. It swivels, and you have the sudden sensation of something hungry fixing on you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: quijian,
      intro: [
        {
          kind: 'text',
          text: "A melodic humming, almost like some heavenly choir, precedes the arrival of a glowing orb. It seems to be made of the very fabric of the heavens, stars swirling deep within its depths. A beautiful sight, if it wasn't racing towards you.",
        },
      ],
    },
  ],
  mapEvents: [
    {
      name: 'Xing Kuilei',
      realm: 'meridianOpening',
      condition: '1',
      image: xingKuilei.image,
      persist: 2,
      cooldown: { min: 3, max: 6 },
      event: [
        {
          kind: 'text',
          text: 'The qi in the Star Draped Peak shudders as the great living meteor before you moves. A colossal hunk of raw star-rock, infused with heavenly energy and moving to stamp out anything that exists in this earthly realm.',
        },
        {
          kind: 'combat',
          enemies: [xingKuilei],
          victory: [
            {
              kind: 'text',
              text: `The ${xingKuilei.name} falls before you.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The ${xingKuilei.name} proves too much for you, and you are forced to flee.`,
            },
          ],
        },
      ],
    },
  ],
};
