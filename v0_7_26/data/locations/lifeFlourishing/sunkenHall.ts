import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/SunkenHall.png';
import icon from '../../../assets/locations/icon/SunkenHall.png';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { sunkenHallName } from '../locationNames';

export const sunkenHall: GameLocation = {
  name: sunkenHallName,
  battleArena: 'driftingStone',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  description:
    'An ancient chamber, long sealed until you broke through the floor above it. Pale stone walls fill this place from the ground to the ceiling you came down through, covered in the same geometric lines as the ruins above, and the air inside is stale with the musky scent of undisturbed eons.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'YanshiYun',
  ambience: 'StoneVault',
  position: { x: 3394, y: -3603 },
  size: 'tiny',
  unlocks: [],
  enemies: [],
  events: [
    {
      rarity: 'mundane',
      condition: '1',
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'sunkenChamberSeen == 0 || yearMonth - sunkenChamberSeen >= 4',
              children: [
                {
                  kind: 'flag',
                  flag: 'sunkenChamberSeen',
                  value: 'yearMonth',
                  global: true,
                },
                {
                  kind: 'text',
                  text: 'Off to one side is a smaller chamber, its walls covered in the same dense geometric lines as the greater hall you landed in. Along one wall, a shallow depression is cut into the floor at a length that matches your body, its edges precise.',
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Lie in the depression',
                      children: [
                        {
                          kind: 'text',
                          text: 'You lower yourself into it. It holds you exactly, your head at one end, your feet at the other, the stone shaped to the curve of a back. The geometric lines on the ceiling above are oriented toward this spot. A slow warmth spreads up through the stone and you instantly recognise the familiar power of qi. Relaxing, you let it carry the energy into you.',
                        },
                        {
                          kind: 'qi',
                          amount:
                            '' + Math.floor(getBreakthroughQi('lifeFlourishing', 'Early') * 0.5),
                        },
                        {
                          kind: 'text',
                          text: 'Eventually the flow slows to a trickle, and then stops. Your back cold once more, you climb out of the depression and move back into the main hall.',
                        },
                      ],
                    },
                    {
                      text: 'Examine the inscriptions',
                      children: [
                        {
                          kind: 'text',
                          text: 'The lines run without gaps for the full height of every wall. You trace one with your finger from shoulder height down to the floor and it continues under the stone. They were either carved before this chamber was assembled, or the walls grew this way. You do not find a seam, a correction, or a place where the pattern was changed.',
                        },
                        {
                          kind: 'text',
                          text: 'Strangely, it also feels new. Like it was built mere years ago, not... eons as the islands would imply. Strangeness that you cannot help but ponder over.',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: 'sunkenEntranceSeen == 0 || yearMonth - sunkenEntranceSeen >= 5',
              children: [
                {
                  kind: 'flag',
                  flag: 'sunkenEntranceSeen',
                  value: 'yearMonth',
                  global: true,
                },
                {
                  kind: 'text',
                  text: 'You look up at the hole you fell through. The edges of the gap are clean, the stone cut in a perfect arc with no fracture lines running outward from it. The slab that gave way lies on the floor where you pushed it aside.',
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Examine the break',
                      children: [
                        {
                          kind: 'text',
                          text: 'The inner edge is beveled, angled inward in a way that would allow a stone disc to seat flush with the floor above and be lifted free from below. The slab was placed there. It was not part of the continuous floor.',
                        },
                        {
                          kind: 'text',
                          text: 'Someone closed this chamber from above, over something built from below. You cannot tell which came first, only that both were deliberate.',
                        },
                      ],
                    },
                    {
                      text: 'Look at the underside of the slab',
                      children: [
                        {
                          kind: 'text',
                          text: "The slab's underside carries the same geometric lines as the walls, running without interruption across its surface. Where it sat in the gap, the lines align exactly with those on the floor beneath it.",
                        },
                        {
                          kind: 'text',
                          text: 'You hold your palm at the junction where the two surfaces nearly meet. The pull is immediate, and you recognise it: qi, bleeding through the seam where an unbroken system was cut apart. You hold still and let it carry into you.',
                        },
                        {
                          kind: 'qi',
                          amount:
                            '' + Math.floor(getBreakthroughQi('lifeFlourishing', 'Early') * 0.3),
                        },
                        {
                          kind: 'text',
                          text: 'You pull your hand back. The draw stops immediately.',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: 'sunkenGeometrySeen == 0 || yearMonth - sunkenGeometrySeen >= 4',
              children: [
                {
                  kind: 'flag',
                  flag: 'sunkenGeometrySeen',
                  value: 'yearMonth',
                  global: true,
                },
                {
                  kind: 'text',
                  text: 'You press your palm against the stone. It is colder than the island above, but under the nearest cluster of geometric lines there is something that draws your attention. You move your hand across the wall from cluster to cluster. The same quality runs through all of it.',
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Follow the lines to their origin',
                      children: [
                        {
                          kind: 'text',
                          text: 'You run your finger along one of the lines. The groove is narrow and even, the same depth at the floor as where it curves overhead. You press your fingernail to the edge. The cut is clean throughout its full length, no roughness anywhere.',
                        },
                        {
                          kind: 'text',
                          text: 'Whatever cut these channels was precise. A feat that would be difficult for even a modern master to replicate, let alone a tool of this age.',
                        },
                      ],
                    },
                    {
                      text: 'Sit and absorb',
                      children: [
                        {
                          kind: 'text',
                          text: 'You sit with your back against the wall and your palms flat on the stone floor. The emission from the stone is slow and steady. You recognise it as qi, diffuse but real, drawn out of whatever source the geometric lines were built to concentrate. You open yourself to it and hold still.',
                        },
                        {
                          kind: 'qi',
                          amount:
                            '' + Math.floor(getBreakthroughQi('lifeFlourishing', 'Early') * 0.4),
                        },
                        {
                          kind: 'text',
                          text: 'When it stops you sit for a moment longer, then rise.',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'The chamber is unchanged. The air is still, the stone cold, the geometric lines covering every surface without interruption. Nothing here has moved since you last left it.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],

  worldMap: { generation: 'ignore' },
};
