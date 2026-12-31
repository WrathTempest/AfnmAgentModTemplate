import lockedWorkshopEmblemIcon from '../../../assets/ui/location/buildings/locked-workshop.png';
import researchEmblemIcon from '../../../assets/ui/location/buildings/research.png';
import wastelandWorkshopSceneImage from '../../../assets/locations/isometric/wastelandWorkshop.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation, buildingTypeToName } from '../../../types/location';
import { tr } from '../../../util/translation';

import icon from '../../../assets/locations/icon/wastelandWorkshop.png';
import bg from '../../../assets/locations/bg/wastelandWorkshop.png';

import { createQuestionAnswerList } from '../../../util/createQuestionAnswerList';
import { madForgespirit } from '../../monsters/coreFormation/madForgeSpirit';
import { vaultCrystalRepaired, vaultDiscovered, vaultRepaired } from '../../quests/questFlags';
import { wastelandWorkshopName } from '../locationNames';
import { flag } from '../../../util/flag';
import { formationMasterMet } from '../../events/formationMaster/formationMasterFlags';
import { itemMap } from '../../items/items';
import { spectralDesigns } from '../../techniques/none/formations/CF/spectralDesigns';
import iconAsset from '../../../assets/locations/icon/MeditativeAcidity.png';
import { forgelordShardConfig } from '../../soulShardDelve/forgelordShard';
import { forgelordsCraftingRoom } from '../../house/forgelordsCraftingRoom';

const spectralDesignsGiven = 'spectralDesignsGiven';
const forgelordCraftingChamberDiscovered = 'forgelordCraftingChamberDiscovered';

export const wastelandWorkshop: GameLocation = {
  locationArt: wastelandWorkshopSceneImage,
  name: wastelandWorkshopName,
  battleArena: 'furnaceHall',
  description:
    'A colossal structure of weathered stone and rusted metal jutting from the shifting sands of the wastes. Adorned with faded engravings of weapons and armour, this construction stands as a monument to the crafting arts.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Reststop',
  ambience: 'Space',
  size: 'small',
  position: { x: -1, y: 45 },
  unlocks: [],
  events: [
    {
      event: [
        {
          kind: 'text',
          text: `Upon arriving to the wasteland workshop you trip on a hard surface below the sands. Unearthing what it was reveals a wooden and stone embossed box.`,
        },
        {
          kind: 'addItem',
          item: itemMap[spectralDesigns.name],
          amount: `1`,
        },
        {
          kind: 'flag',
          flag: spectralDesignsGiven,
          value: '1',
          global: true,
        },
        {
          kind: 'text',
          text: `A bamboo slip is all thats within. Reading through the description briefly, it explains some form of formation core and its control matrices. Storing it away, you get up to continue what you were doing.`,
        },
      ],
      condition: `${flag(formationMasterMet)} == 1 && ${flag(spectralDesignsGiven)} == 0`,
      rarity: 'empowered',
    },
    {
      event: [
        {
          kind: 'text',
          text: 'Something tugs at the qi around you as you step into the workshop, a faint echo of recognition that you have not felt here before. The formations along the walls stir, their lines brightening in slow pulses, and you follow the path to a side chamber you had never paid attention to on prior visits.',
        },
        {
          kind: 'text',
          text: 'Beyond the door, a furnace-mount stands at the centre of a perfectly circular room. The arrays lining the walls are dormant but intact, and a low hum fills the space, the kind of steady presence that suggests the chamber has been waiting, patient and quiet, for someone worthy to step inside and use it.',
        },
        {
          kind: 'text',
          text: "A short inscription carved above the mount catches your eye. Forgelord's own seal, weathered but unmistakable. Whatever this chamber once did for its master, it stands ready to do for you now.",
        },
        {
          kind: 'flag',
          flag: forgelordCraftingChamberDiscovered,
          value: '1',
          global: true,
        },
      ],
      condition: `${flag(vaultRepaired)} == 1 && ${flag(forgelordCraftingChamberDiscovered)} == 0`,
      rarity: 'empowered',
      triggerChance: 0.3,
    },
  ],
  buildings: [
    {
      kind: 'custom',
      name: '???',
      displayName: tr('???', {}, 'unknown'),
      icon: lockedWorkshopEmblemIcon,
      condition: vaultDiscovered + ' == 0',
      eventSteps: [
        {
          kind: 'text',
          text: 'You stand before the imposing entrance of the Workshop. The massive doors, once gleaming with intricate engravings of legendary artifacts, now hang askew on their hinges, corroded by time and the harsh desert winds. Evidently, this place has been long abandoned.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Enter the workshop',
              children: [
                {
                  kind: 'text',
                  text: 'Steeling yourself, you push open the creaking doors and step into the gloom of the abandoned workshop.',
                },
                {
                  kind: 'text',
                  text: 'The air inside is thick with dust and the lingering scent of ancient qi. Shafts of light pierce through gaps in the ceiling, illuminating swirling motes and casting long shadows across the floor. You find yourself in a vast hall, lined with workbenches and strange, twisted contraptions. At the center stands a colossal forge, its fires long extinguished but still radiating an otherworldly warmth.',
                },
                {
                  kind: 'label',
                  label: 'examineStuff',
                },
                ...createQuestionAnswerList(
                  'examineStuff',
                  [
                    {
                      question: 'Examine the workbenches',
                      answer: [
                        {
                          kind: 'text',
                          text: 'You approach one of the workbenches. Its surface is scarred and pitted, bearing the marks of countless experiments. Half-finished projects and bizarre tools lie scattered about, their purposes now lost to time.',
                        },
                        {
                          kind: 'text',
                          text: "You reach out and run your hand across the surface, feeling a faint echo of the sheer quantities of qi that must once have flowed through this place. A similar echo to that which you felt in the workshop on First Mountain. Forgelord's touch.",
                        },
                      ],
                    },
                    {
                      question: 'Investigate the central forge',
                      answer: [
                        {
                          kind: 'text',
                          text: 'You cautiously approach the massive central forge. Its size is intimidating, clearly meant for crafting items of immense power. The metal is cold to the touch, but you can feel a faint vibration, as if some energy still lingers within.',
                        },
                        {
                          kind: 'text',
                          text: 'Yet, try as you might. <i>Focus</i> as you might, you cannot touch it. It seems the power is faded too far for any but the original creator to access.',
                        },
                      ],
                    },
                    {
                      question: 'Inspect the twisted contraptions',
                      answer: [
                        {
                          kind: 'text',
                          text: 'You walk among the strange, twisted contraptions that line the walls of the workshop. Each one is a marvel of craftsmanship and arcane engineering, though their purpose eludes you. If they once served a practical function, the degradations of time have long since eroded them away.',
                        },
                        {
                          kind: 'text',
                          text: 'Still, you sense a lingering power within these devices. A power that reminds you of the very workshop within which you are standing. If you are not mistaken, these novel devices were conceived and constructed in this very place.',
                        },
                      ],
                    },
                  ],
                  {
                    question: 'Head deeper into the workshop',
                    answer: [
                      {
                        kind: 'text',
                        text: 'There is nothing left out here for you to find. If you want to uncover the secrets of this place, you will need to venture deeper into the workshop.',
                      },
                    ],
                  },
                  true,
                ),
                {
                  kind: 'text',
                  text: 'The air grows colder as you venture deeper into the workshop, taking on the cloying sweetness of creeping decay. Yet, with the slow death of the air, the qi grows revitalised, pulsing through the air like a heartbeat. Something is still active.',
                },
                {
                  kind: 'text',
                  text: `"L-Lo... looorrrddd..." A groan echoes through the still air, shattering the stillness and sending you spinning to face the source. A glowing mass of qi, twisted and corrupted, forces its way out of the wall, its form flickering and unstable.`,
                },
                {
                  kind: 'text',
                  text: `"Abandoned... Left... How can we ascend if you don't take us... BETRAYER!!!" It roars. Then surges forward with a horrifying howl.`,
                },
                {
                  kind: 'combat',
                  enemies: [madForgespirit],
                  victory: [
                    {
                      kind: 'text',
                      text: 'With a final mournful howl, the spirit disintegrates into motes of light, leaving you alone in the dark.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'You fall, and the spirit descends upon you like a cascade of vicious qi. It slams into you, blasting the qi from your meridians in an instant and leaving you shaking and weak.',
                    },
                    {
                      kind: 'qi',
                      amount: '-qi',
                    },
                    {
                      kind: 'text',
                      text: 'Then, with a final mournful howl, the spirit disintegrates into motes of light, leaving you alone in the dark.',
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: 'As you continue on, an eerie calm settles over the workshop. What once felt hostile now felt... dead. Truly so, in an abandoned and empty way, primed and ready for a new {master/mistress}. Then, the corridor suddenly ends.',
                },
                {
                  kind: 'text',
                  text: 'You find yourself standing at the edge of a large room. Every available surface within is inscribed with formations and runes, intricately weaving through, over, and into one another. The walls are lined with mirrors, sending an infinite series of reflections extending out to infinity to either side, giving the formations a three dimensional depth that hurts your mind to look at. It is a dazzling display of craftsmanship and power. A display only marred by the fact that it all stands as dead as the rest of the workshop.',
                },
                {
                  kind: 'text',
                  text: "It takes some time of studying, but you slowly begin to follow what the formation is designed to do. It seems to be designed to allow the user to peer into the truths behind any object, at the ways they fit into the rich tapestry of the world. A powerful tool, if only it still worked. And then you find the reason that it doesn't. A massive, glowing crystal, cracked and shattered, lies in the corner of the room. It seems to be the source of the formation's power, and the reason it no longer functions. If you want to make use of this place, you will need to find a way to repair it.",
                },
                {
                  kind: 'text',
                  text: 'Gathering as many shards of the crystal as you can, you place them into your Spatial Ring. Maybe the Forge Spirit back on First Mountain will be able to help you repair it.',
                },
                {
                  kind: 'flag',
                  flag: vaultDiscovered,
                  value: '1',
                  global: true,
                },
              ],
            },
            {
              text: 'Leave',
              children: [
                {
                  kind: 'text',
                  text: 'You decide that now is not the time to explore the workshop and turn back.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
      ],
    
      position: { x: 0.5688914747031782, y: 0.5541483438568208 },
},
    {
      kind: 'custom',
      name: buildingTypeToName.research,
      icon: researchEmblemIcon,
      condition: vaultDiscovered + ' == 1 && ' + vaultCrystalRepaired + ' == 0',
      eventSteps: [
        {
          kind: 'text',
          text: "You reenter the Vault of Infinite Reflections, a million million copies of your figure dancing off in all directions along the mirrored walls. Sadly, the place seems just as dead as you'd last seen it. You'll have to repair the power crystal to bring it back to life. Maybe the Forge Spirit on First Mountain can help?",
        },
      ],
    
      position: { x: 0.6942303561862282, y: 0.6028698520740972 },
},
    {
      kind: 'custom',
      name: buildingTypeToName.research,
      icon: researchEmblemIcon,
      condition: vaultCrystalRepaired + ' == 1 && ' + vaultRepaired + ' == 0',
      eventSteps: [
        {
          kind: 'text',
          text: 'You reenter the Vault of Infinite Reflections, a million million copies of your figure dancing off in all directions along the mirrored walls. Moving to the far side of the chamber, you place the repaired crystal back into the formation. The room shudders, and the mirrors begin to glow with a fierce light, the formation coming back to life.',
        },
        {
          kind: 'text',
          text: 'Then, with a sudden pulse of light bright enough to blind you for a few moments, the formation is back up and running. At the center of the room floats an orb, shimmering with a thousand colours and casting a rainbow of light across the walls. The Vault of Infinite Reflections is ready to be used once more.',
        },
        {
          kind: 'flag',
          flag: vaultRepaired,
          value: '1',
          global: true,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'vaultRepaired',
        },
        {
          kind: 'changeScreen',
          screen: 'research',
        },
      ],
    
      position: { x: 0.6963838688377539, y: 0.6043028376098997 },
},
    {
      kind: 'research',
      condition: vaultRepaired + ' == 1',
    
      position: { x: 0.6945506870818644, y: 0.605735823145702 },
},
    {
      kind: 'reforge',
      condition: vaultRepaired + ' == 1',
    
      position: { x: 0.3115895199770765, y: 0.3177057304494497 },
},
    {
      kind: 'crafting',
      condition: forgelordCraftingChamberDiscovered + ' == 1',
      fixedCraftingRoom: forgelordsCraftingRoom,
    
      position: { x: 0.16718935552593214, y: 0.4684743182123504 },
},
    {
      kind: 'altar',
      condition: vaultDiscovered + ' == 1',
      buff: {
        name: 'Meditative Acidity',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.3,
              stat: 'power',
              scaling: 'stacks',
            },
            damageType: 'disruption',
          },
          {
            kind: 'damage',
            amount: {
              value: 0.15,
              stat: 'power',
              scaling: 'stacks',
            },
            damageType: 'corrupt',
          },
        ],
        stacks: 1,
      },
      breakthroughReward: {
        craftingStats: {
          maxpool: {
            value: 15,
            stat: undefined,
          },
          intensity: {
            value: 0.1,
            stat: 'intensity',
          },
        },
      },
    
      position: { x: 0.9053684826890253, y: 0.6536345588345049 },
},
    {
      kind: 'soulShardDelve',
      delveKey: forgelordShardConfig.key,
      condition: flag(vaultRepaired) + ' == 1',
    
      position: { x: 0.7966100639116948, y: 0.909833863239443 },
},
  ],
};

export const wastelandWorkshopUnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'A colossal structure of weathered stone and rusted metal juts from the shifting sands of the wastes. A pagoda adorned with faded engravings of weapons and armour, a monument to the crafting arts.',
  },
  {
    kind: 'unlockLocation',
    location: wastelandWorkshop.name,
  },
];
