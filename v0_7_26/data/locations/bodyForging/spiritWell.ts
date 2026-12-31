import icon from '../../../assets/locations/icon/spiritWell.png';
import bg from '../../../assets/locations/bg/spiritWell.png';
import { GameLocation } from '../../../types/location';
import type { EventStep } from '../../../types/event';
import { jurenzai } from '../../monsters/bodyForging/jurenzai';
import { shizheCollosus } from '../../monsters/bodyForging/shizheCollosus';
import { spiritWellName } from '../locationNames';
import { alpha } from '../../../util/alphaBuff';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { qiTreeClipping } from '../../items/trophies/qiTreeClipping';
import { youngDragonUnlocked } from '../../quests/questFlags';
import { dragonYouth } from '../../monsters/bodyForging/dragonYouth';
const _collossiBattleComplete = 'collossiBattleComplete';

const youngDragonEncounter: EventStep[] = [
  {
    kind: 'text',
    text: `The soft glow of the spirit well illuminates the forest around you. A serene image that is broken by a juvenile cry off to your left.`,
  },
  {
    kind: 'text',
    text: 'Crouching quickly, you approach cautiously and find a small dragon-beast curled up in the grass and weeds. You slowly prime your body before rushing out to strike it first.',
  },
  {
    kind: 'combat',
    enemies: [dragonYouth],
    victory: [
      {
        kind: 'text',
        text: 'The dragon falls still and you back up panting. With its reverse scale secured, you can proceed with crafting the infusion reagent.',
      },
    ],
    defeat: [
      {
        kind: 'text',
        text: 'The dragon proves too much and you are forced to flee.',
      },
    ],
  },
];

export const spiritWell: GameLocation = {
  name: spiritWellName,
  battleArena: 'rootClearing',
  description:
    'The heart of the Heian forest and the source of the qi that infuses it. The spirit beasts dwelling here sit at the very peak of the Body Forging realm, and attack all trespassers mercilessly.',
  realm: 'bodyForging',
  realmProgress: 'Late',
  image: bg,
  screenEffect: 'mist',
  music: 'Forest',
  ambience: 'Forest',
  icon: icon,
  size: 'small',
  unlocks: [],
  position: { x: 1094, y: 1233 },
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: shizheCollosus,
      intro: [
        {
          kind: 'text',
          text: 'The crashing of heavy feet heralds the approach of a colossal spirit beast, grown loathsomely large by feasting on the qi that saturates this place. That same insatiable qi greed drives it to attack all trespassers, and that means you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: jurenzai,
      intro: [
        {
          kind: 'text',
          text: 'The buzzing of hundreds of tiny wings suddenly fills the air, jerking your attention away from searching for wells of qi. The insects flood down through the trees towards you, circling you just out of reach then shoot away again. Then, a great crashing sounds through the forest as the swarmlord catches your scent.',
        },
      ],
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      event: [
        {
          kind: 'text',
          text: 'You are navigating through the whispering mists of the Spirit Well, focused on little else but avoiding collision with the trees that periodically spring from the grey shroud, when something catches your attention. A pulse of qi, more powerful than anything you have yet experienced here. It thrums in your veins, a siren call that you cannot ignore.',
        },
        {
          kind: 'text',
          text: "As you approach the source, the mists part, and you stop dead. It seems you are not the only one to have been drawn to this place. A pair of Shizhe Colossus, monstrous in size even compared to the rest of their species, stand over a small tree atop a pool. Glowing azure strands of qi-infused water spiral up the tree's trunk, before collecting on the leaves in glistening droplets. Droplets that the colossi are greedily lapping up. If you want to acquire this natural treasure for yourself, you will have to fight for it.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the Colossi to their meal',
              children: [
                {
                  kind: 'text',
                  text: 'Deciding the battle seems for too dangerous for the potential reward, you turn and retreat back into the mists.',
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
                  enemies: [alpha(shizheCollosus), alpha(shizheCollosus)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The two colossi fall before you might, and you step around their cooling corpses to approach the tree. It is a small thing, almost delicate, yet it exudes an aura of power that almost feels tangible in the air. You reach out to touch it, something shifts within. A branch detaches from the tree, falling into your hand and sending a burst of almighty qi through you that brings you to your knees.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + getBreakthroughQi('meridianOpening', 'Late'),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: qiTreeClipping.name,
                      },
                      amount: '1',
                    },
                    {
                      kind: 'text',
                      text: 'Placing the trophy into your spatial ring, you stand and leave the battlesite behind, the mists closing in around you as you disappear back into the forest.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The two colossi are too much for you to handle. You are forced to retreat, nursing your wounds as you disappear back into the mists.',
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
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'spiritWellNodeEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You round a bend in the well's edge and the mist ahead thins. A section where the qi is visibly higher, the air thickened to near-liquid density. Two Shizhe Colossi have claimed it, standing in the node and absorbing with the indifference of beasts that expect no challenge. The node is already equalizing. Whatever opened it will not hold much longer.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the colossi to it',
              children: [
                {
                  kind: 'text',
                  text: 'You step back into the mist. The concentration dissipates before you are out of earshot.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Contest the node',
              children: [
                {
                  kind: 'combat',
                  enemies: [shizheCollosus, shizheCollosus],
                  victory: [
                    {
                      kind: 'text',
                      text: 'Both colossi fall. You step into the node before it equalizes. The concentration is dense enough that you feel it as physical pressure before your qi absorbs it.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Late') * 0.4),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Two colossi in that tight a space proves too much. You pull back into the mist to recover.',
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
      condition: youngDragonUnlocked,
      event: youngDragonEncounter,
    },
  ],
  mapEvents: [
    {
      event: youngDragonEncounter,
      name: dragonYouth.name,
      realm: 'bodyForging',
      condition: youngDragonUnlocked,
      image: dragonYouth.image,
      persist: 4,
      cooldown: { min: 6, max: 16 },
    },
  ],
};
