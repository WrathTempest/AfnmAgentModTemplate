import shatteredCrucibleRuinEmblemIcon from '../../../assets/ui/location/buildings/shattered-crucible-ruin.png';
import blossomRuin2SceneImage from '../../../assets/locations/isometric/blossomRuin2.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/blossomRuin2.png';
import bg from '../../../assets/locations/bg/blossomRuin2.png';
import { blossomTextFragments } from '../../quests/questFlags';

export const blossomRuin2FirstVisit = 'blossomRuin2FirstVisit';

export const blossomRuin2: GameLocation = {
  locationArt: blossomRuin2SceneImage,
  name: 'Shattered Crucible Ruin',
  battleArena: 'desertRuins',
  description:
    'A vast complex of crumbling stone structures sprawls across the desert, its weathered walls adorned with faded formations. At its center, a massive circular foundation hints at the remnants of some great work, now buried beneath millennia of shifting sands.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Wastes',
  ambience: 'WindsweptRuins',
  size: 'small',
  position: { x: 170, y: -212 },
  unlocks: [],
  buildings: [
    {
      kind: 'custom',
      condition: blossomRuin2FirstVisit + ' == 0',
      name: 'Shattered Crucible Ruin',
      icon: shatteredCrucibleRuinEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'You enter the ruin cautiously, your footsteps muffled by the soft sand. Up close, the scale of the ruin is even more impressive. The massive blocks of stone and intricately carved facades speak to a grandeur and sophistication that must have been a true wonder to behold.',
        },
        {
          kind: 'text',
          text: 'Yet, it is the formations that truly draw your eye. Powerful and ancient, they still pulse with a power that seems barely faded by the passage of time. From your understanding, they seem to be channelling qi to something within, a subtle flow that tickles at the very edge of your senses.',
        },
        {
          kind: 'text',
          text: "Moving on, you follow the qi into the heart of the ruin. A massive, circular chamber, dominated by a towering stone door. The door is covered in intricate carvings and glowing sigils, pulsing with a steady rhythm that seems to resonate deep within your bones. As you approach, you feel a sudden pressure, a resistance that grows stronger with each step. It's as if the very air around the door is pushing you back, warning you away.",
        },
        {
          kind: 'text',
          text: 'You press forward, gritting your teeth against the increasing force. As you draw near, you see that the sigils on the door are not just decorative. They form a complex array, a sealing barrier of immense power. You can feel it thrumming with energy, a palpable force that seems to fill the entire chamber.',
        },
        {
          kind: 'text',
          text: 'Unlike the rest of the ruin, however, this chamber does not seem to have been degraded by the passage of time. No, here it is obviously far more deliberate. A tablet of flowing, flowery script lies shattered to one side, surrounded by the broken remains of a dozen or more hammers and maces. The door itself is marred by deep gouges, as if something had tried to force its way in, without avail. And here and there, you see the dark stains of dried blood, long since turned to dust.',
        },
        {
          kind: 'text',
          text: 'Struggling over to the tablet, you gather its shattered fragments into your spatial ring. Even though you cannot approach the door any further, maybe translating the tablet will give you some insight into the ruin and its purpose.',
        },
        {
          kind: 'flag',
          flag: blossomTextFragments,
          value: blossomTextFragments + ' + 1',
          global: true,
        },
        {
          kind: 'flag',
          flag: blossomRuin2FirstVisit,
          value: '1',
          global: true,
        },
        {
          kind: 'text',
          text: 'With one last regretful look at the door and the secrets it holds, you let the pressure force you back out of the chamber and into the light of day.',
        },
      ],
    
      position: { x: 0.4118157150510172, y: 0.38362306509635336 },
},
    {
      kind: 'custom',
      condition: blossomRuin2FirstVisit + ' == 1',
      name: 'Shattered Crucible Ruin',
      icon: shatteredCrucibleRuinEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'You enter the central room once more, facing down against the massive door. Gritting your teeth against the increasing force, you take step and step forward. Each step increases the pressure tenfold, then tenfold once more, until you are almost bent double against the force. Then, finally, you are forced to stop. This formation is beyond you to break.',
        },
        {
          kind: 'text',
          text: 'With one last regretful look at the door and the secrets it holds, you let the pressure force you back out of the chamber and into the light of day.',
        },
      ],
    
      position: { x: 0.4104595412809746, y: 0.38362306509635336 },
},
  ],
};

export const blossomRuin2UnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'The monotony of endless dunes suddenly gives way to an expanse of ancient stonework, its dilapidated forms rising from the sand like the bones of a long-dead behemoth. Walls of stone stand resolute against the ravages of time, their surfaces etched with the intricate patterns of formations that seem to shift and dance in the shimmering heat.',
  },
  {
    kind: 'unlockLocation',
    location: blossomRuin2.name,
  },
];
