import { GameLocation } from '../../../types/location';
import { bifangCraneCorpseName } from '../locationNames';

import icon from '../../../assets/locations/icon/bifangCraneCorpse.png';
import bg from '../../../assets/locations/bg/bifangCraneCorpse.png';
import { yonzhong } from '../../monsters/meridianOpening/yonzhong';
import { shaoshang } from '../../monsters/meridianOpening/shaoshang';
import { everBurningTentacle } from '../../items/trophies/everBurningTentacle';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { alpha, alphaPlus } from '../../../util/alphaBuff';
import { burningCore } from '../coreFormation/burningCore';
import { burningCoreUnlocked, calamityShardDiscovered } from '../../flags/eventFlags';
import { bifangTeamUp } from '../../events/teamUpEvents/bifangTeamUp';
import { calamityShard } from '../../items/artefacts/calamityShard';
import { twisted } from '../../../util/twisted';

const fishBattleComplete = 'fishBattleComplete';

export const bifangCraneCorpse: GameLocation = {
  name: bifangCraneCorpseName,
  battleArena: 'scorchedGround',
  description:
    'The ever burning corpse of a fallen Bifang Crane. Qi and flames roil off it in equal amounts, keeping the waters of the lake encompassing it at their eternal boil.',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  image: bg,
  screenEffect: 'bubbles',
  music: 'Lake',
  ambience: 'BoilingLake',
  icon: icon,
  size: 'small',
  unlocks: [
    {
      location: burningCore,
      condition: burningCoreUnlocked,
      distance: 1,
    },
  ],
  position: { x: 1702, y: 2734 },
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: yonzhong,
      intro: [
        {
          kind: 'text',
          text: 'The overwhelming heat of these depths fills the water around you with a wall of bubbles, so it is only at the very last moment that you spot the bloating shape of a massive fish before it is on top of you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: shaoshang,
      intro: [
        {
          kind: 'text',
          text: 'A horribly engorged, yet sleek, shape flits between rock formations ahead of you. As it passes each, a renewed burst of boiling bubbles explodes out behind it, and the fish accelerates even further. Then it turns and races straight towards you.',
        },
      ],
    },
  ],
  events: [
    bifangTeamUp,
    {
      rarity: 'incandescent',
      condition: `1`,
      event: [
        {
          kind: 'text',
          text: 'You are swimming around the outskirts of the great cavern containing the eternal blaze at the deepest point of the lake, when you spot a chunk of that very flame break off and fall to rest on the lakebed far beneath you. The qi it emits is intoxicating, and pulsing out in great waves that you cannot help but swim towards.',
        },
        {
          kind: 'text',
          text: 'You are, however, not the only one attracted by this natural treasure. Two massive beasts, each the size of a boat, are already circling the flame. Their bodies pulse in time with the qi, the flames licking along their spines swelling with every passing moment as they feed upon its power. The nearest one breaks from its circuit and turns to face you, jaws parting.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the beasts to their meal',
              children: [
                {
                  kind: 'text',
                  text: 'Deciding the battle seems for too dangerous for the potential reward, you turn and swim away.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Attack',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(shaoshang), alpha(shaoshang)],
                  victory: [
                    {
                      kind: 'text',
                      text: "The corpses of the beasts bloodied and broken and settling on the lakebed, you swim past them to claim your prize. The flame flickers as you approach, almost as if alive. It's shaped strangely, like a tentacle made of pulsing blue and red flames. You reach out to touch it, flinching as you brace yourself to be burned, but the expected pain never comes. Instead, the flame wraps around your hand, and you feel a surge of power unlike anything you have ever experienced before.",
                    },
                    {
                      kind: 'qi',
                      amount: '' + getBreakthroughQi('qiCondensation', 'Late'),
                    },
                    {
                      kind: 'text',
                      text: 'Its power all but spent, you grasp the tentacle of dull flame and place it into your spatial ring.',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: everBurningTentacle.name,
                      },
                      amount: '1',
                    },
                    {
                      kind: 'flag',
                      flag: fishBattleComplete,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'text',
                      text: 'Your trophy claimed, you turn and swim back towards the surface.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The two beasts are too much for you to handle. You are forced to retreat, nursing your wounds as you frantically swim back towards the surface.',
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
    {
      rarity: 'transcendent',
      condition: `${calamityShardDiscovered} == 0`,
      pity: true,
      event: [
        {
          kind: 'text',
          text: "A glimmer shines in the depths of the lake, warping through the constantly churning water ahead of you. A device of some kind, lodged in the rock beneath the lake. There's something about it that calls to you, a strange and compelling pull, infused with a power you can feel even from this distance.",
        },
        {
          kind: 'text',
          text: "Swimming closer, great shapes uncover themselves from the dark: broken walls and formations, gallows and chains, the remnants of some long-dead prison. At its heart lies the device, pride of place in the center of what may once have been a circular chamber, pulsing with power still. But it is not unguarded, and the creatures circling it have evidently been greatly empowered by the strange thing's presence.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Swim away',
              children: [
                {
                  kind: 'text',
                  text: 'The risk is not worth it. You turn and swim out into the dark once more.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Claim the device for yourself',
              children: [
                {
                  kind: 'combat',
                  enemies: [twisted(alphaPlus(shaoshang)), twisted(alphaPlus(yonzhong))],
                  victory: [
                    {
                      kind: 'text',
                      text: 'Finally, the beasts fall, their blood and ichor staining the water around you. Carefully, you swim towards the device, reaching out to grasp it. A yank pulls it free from the decayed mount that once held it. It is an angular shard of some kind, pulsing with power and vicious need for blood. A killing device. An infusion of qi, and it is yours.',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: calamityShard.name,
                      },
                      amount: '1',
                    },
                    {
                      kind: 'flag',
                      flag: calamityShardDiscovered,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'text',
                      text: 'You pocket it and swim back out into the dark.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Whatever nature has infused these beasts, it is too much for you to handle. You are forced to flee.',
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
};
