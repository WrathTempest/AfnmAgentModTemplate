import witheredBloomRuinEmblemIcon from '../../../assets/ui/location/buildings/withered-bloom-ruin.png';
import scarletChamberEmblemIcon from '../../../assets/ui/location/buildings/scarlet-chamber.png';
import skyBlueChamberEmblemIcon from '../../../assets/ui/location/buildings/sky-blue-chamber.png';
import marbleChamberEmblemIcon from '../../../assets/ui/location/buildings/marble-chamber.png';
import goldenChamberEmblemIcon from '../../../assets/ui/location/buildings/golden-chamber.png';
import silverChamberEmblemIcon from '../../../assets/ui/location/buildings/silver-chamber.png';
import blossomRuin1SceneImage from '../../../assets/locations/isometric/blossomRuin1.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/blossomRuin1.png';
import bg from '../../../assets/locations/bg/blossomRuin1.png';
import { createQuestionAnswerList } from '../../../util/createQuestionAnswerList';
import {
  dongTiaoTranslationUnlocked,
  tapestryDiscovered,
  tapestryTranslated,
} from '../../quests/questFlags';
import { witheredBloomRuinName } from '../locationNames';
import { maxRealmAffinity } from '../../../util/maxRealmAffinity';
import { symbioticParasite } from '../../techniques/dual/4/blossomRuin/symbioticParasite';
import { thunderblossomCascade } from '../../techniques/dual/4/blossomRuin/thunderblossomCascade';
import { cosmicVine } from '../../techniques/dual/4/blossomRuin/cosmicVine';
import { infestedStrike } from '../../techniques/dual/4/blossomRuin/infestedStrike';
import { ironcladGarden } from '../../techniques/dual/4/blossomRuin/ironcladGarden';

const blossomRuin1BloodTechniqueLearned = 'blossomRuin1BloodTechniqueLearned';
const blossomRuin1CloudTechniqueLearned = 'blossomRuin1CloudTechniqueLearned';
const blossomRuin1CelestialTechniqueLearned = 'blossomRuin1CelestialTechniqueLearned';
const blossomRuin1FistTechniqueLearned = 'blossomRuin1FistTechniqueLearned';
const blossomRuin1WeaponTechniqueLearned = 'blossomRuin1WeaponTechniqueLearned';

export const blossomRuin1: GameLocation = {
  locationArt: blossomRuin1SceneImage,
  name: witheredBloomRuinName,
  battleArena: 'oasisClay',
  description:
    'A colossal stone structure rises from the endless dunes of the Wastes, its weathered facade etched with intricate, vaguely-floral patterns. The ancient edifice stands as a silent sentinel in the barren landscape, its true purpose lost to the sands of time.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Wastes',
  ambience: 'WindsweptRuins',
  size: 'small',
  position: { x: -171, y: -8 },
  unlocks: [],
  buildings: [
    {
      kind: 'custom',
      condition: tapestryDiscovered + ' == 0',
      name: 'Withered Bloom Ruin',
      icon: witheredBloomRuinEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'As you approach the entrance to the sanctum, you feel a strange sensation wash over you - a tingling at the edge of your consciousness, like a half-remembered dream. The door before you is massive, hewn from a single slab of stone. Intricate patterns are carved into its surface, the grooves filled with a substance that might once have been vibrant, but has long since faded to a dull, earthy hue.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Examine the carvings',
              children: [],
            },
          ],
        },
        {
          kind: 'text',
          text: "You step closer, running your fingers along the grooves of the carvings. The patterns are unlike anything you've seen before - complex, interwoven, almost organic in their design. As you trace the lines, you feel a faint pulse of energy, ancient and powerful. For a moment, your vision blurs, and you see a flash of images - a vast chamber, walls adorned with pulsing flowers, a figure standing in the center, face etched with grim determination. As quickly as it appeared, the vision fades, leaving you once again standing before the door, your heart racing.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Push open the door',
              children: [],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You place your hands against the stone, feeling the rough texture beneath your palms. With a deep breath, you push, channelling your qi into the ancient door. For a moment, nothing happens. Then, with a groan that seems to come from the very depths of the earth, the door begins to move. Inch by inch, it swings open, revealing a darkened passageway beyond. A gust of wind blows out from within, stale and musty, carrying with it the scent of dust and decay.',
        },
        {
          kind: 'text',
          text: 'As you venture deeper into the sanctum, the air grows thick with the weight of ages. Dust motes dance in the faint light that filters through cracks in the ancient walls, and the silence is broken only by the soft whisper of your footsteps on the stone floor. Ahead, the passageway opens into a vast chamber, its walls lost in shadow. As you step into the room, you feel a sudden pulse of energy, and the darkness seems to recede, revealing a sight that takes your breath away.',
        },
        {
          kind: 'text',
          text: "The walls of the chamber are adorned with a vast chiselled tapestry of flowers, each blossom unique, each petal pulsing with an inner light. The colors are unlike anything you've seen before - vibrant hues that seem to shift and change before your eyes, weaving together into intricate patterns that hint at a deeper meaning.",
        },
        ...createQuestionAnswerList(
          'tapestry',
          [
            {
              question: 'Touch one of the flowers',
              answer: [
                {
                  kind: 'text',
                  text: 'You reach out, your fingers brushing against the carved petals of a particularly vibrant blossom. Strangely, it feels almost soft. Almost real. Instantly, a jolt of energy surges through you, and your mind is filled with a rush of images and sensations.',
                },
                {
                  kind: 'text',
                  text: 'You see a figure, tall and proud, standing before the tapestry. His face is etched with lines of care and determination, his eyes filled with a fierce light. He raises his hands, and the flowers begin to glow, pulsing in time with the rhythm of his qi. The vision shifts, and you see the figure again, this time hunched over a desk, scrolls and tomes scattered before him. He writes feverishly, his brush dancing over the parchment, the characters seeming to glow with an inner fire.',
                },
                {
                  kind: 'text',
                  text: 'Then, just as suddenly as it arrived, the vision shatters, and you find yourself back in the chamber, your hand still outstretched. The flower you touched is gone, leaving behind only a faint shimmer in the air.',
                },
              ],
            },
            {
              question: 'Study the patterns',
              answer: [
                {
                  kind: 'text',
                  text: "Your eyes roam over the vast expanse of the tapestry. As you study the patterns, you begin to discern a structure, a logic to the arrangement of the blossoms. It is there, at the tip of your tongue, tickling your mind with its elusiveness. It's all connected, intertwined and flowing into each other in a complex web of relationships, a system of knowledge that is as beautiful as it is profound. Yes, this is no mere decoration. It is a map, a guide to a deeper understanding of the very nature of qi itself. Tantalisingly close, yet just out of reach.",
                },
              ],
            },
          ],
          { question: 'Step back from the tapestry', answer: [] },
          true,
        ),
        {
          kind: 'text',
          text: "You step back, your mind racing. It's clear that this is something special. Something powerful. But, also, it is incomplete, its patterns fragmented and faded in places. If you want to truly understand its secrets, you'll need to find a way to restore it to its former glory.",
        },
        {
          kind: 'flag',
          flag: tapestryDiscovered,
          value: '1',
          global: true,
        },
      ],
    
      position: { x: 0.552, y: 0.41 },
},
    {
      kind: 'custom',
      condition: tapestryDiscovered + ' == 1 && ' + dongTiaoTranslationUnlocked + ' == 0',
      name: 'Withered Bloom Ruin',
      icon: witheredBloomRuinEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: "You return to study the stone tapestry, your eyes wandering over its delicate patterns. The flowers seem to pulse with an inner light, their colors shifting and changing as you watch. Yet, its meaning continues to elude you. You'll need to find a true translator to unlock its secrets.",
        },
      ],
    
      position: { x: 0.552, y: 0.41 },
},
    {
      kind: 'custom',
      condition: tapestryTranslated + ' == 1',
      name: 'Withered Bloom Ruin',
      icon: witheredBloomRuinEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'You return to study the stone tapestry, your eyes wandering over its delicate patterns. The flowers seem to pulse with an inner light, their colors shifting and changing as you watch. A beautiful display of power and grace.',
        },
      ],
    
      position: { x: 0.552, y: 0.41 },
},
    {
      kind: 'custom',
      condition: tapestryTranslated + ' == 1 && ' + blossomRuin1BloodTechniqueLearned + ' == 0',
      name: 'Scarlet Chamber',
      icon: scarletChamberEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'You enter a chamber of deep red stone, the walls adorned with intricate carvings of blossoms and vines. In the center of the room, a stone pedestal rises, upon which is inscribed an intricately layered formation in the Dong Tiang script. The characters seem to pulse with an inner light, and you feel a faint hum of energy in the air around you.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Study the formation',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'affinity',
                    element: 'blossom',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                  {
                    kind: 'affinity',
                    element: 'blood',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                ],
              },
              children: [],
            },
            {
              text: 'Leave the chamber',
              children: [
                {
                  kind: 'text',
                  text: 'There is something about the formation that feels... unknowable to you. Vowing to return later, you leave the chamber.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You approach the formation, your eyes tracing the complex interweaving of characters. The script is beautiful, its lines flowing and shifting in a way that seems almost alive. As you study it, you feel a strange sense of familiarity, as if the characters are speaking to you on a level beyond words. You reach out, your fingers brushing against the stone. Instantly, a surge of energy flows through you, and your mind is filled with a rush of images and sensations. And knowledge.',
        },
        {
          kind: 'unlockTechnique',
          technique: symbioticParasite.name,
        },
        {
          kind: 'text',
          text: 'Then, just as suddenly as it arrived, the vision shatters, and you find yourself back in the chamber, your hand still outstretched. The formation before you is gone, leaving behind only a faint shimmer in the air.',
        },
        {
          kind: 'flag',
          flag: blossomRuin1BloodTechniqueLearned,
          value: '1',
          global: true,
        },
      ],
    
      position: { x: 0.152, y: 0.53 },
},
    {
      kind: 'custom',
      condition: tapestryTranslated + ' == 1 && ' + blossomRuin1CloudTechniqueLearned + ' == 0',
      name: 'Sky-Blue Chamber',
      icon: skyBlueChamberEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'You enter a chamber of sky blue stone, the walls adorned with intricate carvings of blossoms and vines. In the center of the room, a stone pedestal rises, upon which is inscribed an intricately layered formation in the Dong Tiang script. The characters seem to pulse with an inner light, and you feel a faint hum of energy in the air around you.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Study the formation',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'affinity',
                    element: 'blossom',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                  {
                    kind: 'affinity',
                    element: 'cloud',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                ],
              },
              children: [],
            },
            {
              text: 'Leave the chamber',
              children: [
                {
                  kind: 'text',
                  text: 'There is something about the formation that feels... unknowable to you. Vowing to return later, you leave the chamber.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You approach the formation, your eyes tracing the complex interweaving of characters. The script is beautiful, its lines flowing and shifting in a way that seems almost alive. As you study it, you feel a strange sense of familiarity, as if the characters are speaking to you on a level beyond words. You reach out, your fingers brushing against the stone. Instantly, a surge of energy flows through you, and your mind is filled with a rush of images and sensations. And knowledge.',
        },
        {
          kind: 'unlockTechnique',
          technique: thunderblossomCascade.name,
        },
        {
          kind: 'text',
          text: 'Then, just as suddenly as it arrived, the vision shatters, and you find yourself back in the chamber, your hand still outstretched. The formation before you is gone, leaving behind only a faint shimmer in the air.',
        },
        {
          kind: 'flag',
          flag: blossomRuin1CloudTechniqueLearned,
          value: '1',
          global: true,
        },
      ],
    
      position: { x: 0.834, y: 0.775 },
},
    {
      kind: 'custom',
      condition: tapestryTranslated + ' == 1 && ' + blossomRuin1CelestialTechniqueLearned + ' == 0',
      name: 'Marble Chamber',
      icon: marbleChamberEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'You enter a chamber of brilliant white marble, the walls adorned with intricate carvings of blossoms and vines. In the center of the room, a stone pedestal rises, upon which is inscribed an intricately layered formation in the Dong Tiang script. The characters seem to pulse with an inner light, and you feel a faint hum of energy in the air around you.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Study the formation',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'affinity',
                    element: 'blossom',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                  {
                    kind: 'affinity',
                    element: 'celestial',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                ],
              },
              children: [],
            },
            {
              text: 'Leave the chamber',
              children: [
                {
                  kind: 'text',
                  text: 'There is something about the formation that feels... unknowable to you. Vowing to return later, you leave the chamber.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You approach the formation, your eyes tracing the complex interweaving of characters. The script is beautiful, its lines flowing and shifting in a way that seems almost alive. As you study it, you feel a strange sense of familiarity, as if the characters are speaking to you on a level beyond words. You reach out, your fingers brushing against the stone. Instantly, a surge of energy flows through you, and your mind is filled with a rush of images and sensations. And knowledge.',
        },
        {
          kind: 'unlockTechnique',
          technique: cosmicVine.name,
        },
        {
          kind: 'text',
          text: 'Then, just as suddenly as it arrived, the vision shatters, and you find yourself back in the chamber, your hand still outstretched. The formation before you is gone, leaving behind only a faint shimmer in the air.',
        },
        {
          kind: 'flag',
          flag: blossomRuin1CelestialTechniqueLearned,
          value: '1',
          global: true,
        },
      ],
    
      position: { x: 0.312, y: 0.84 },
},
    {
      kind: 'custom',
      condition: tapestryTranslated + ' == 1 && ' + blossomRuin1FistTechniqueLearned + ' == 0',
      name: 'Golden Chamber',
      icon: goldenChamberEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'You enter a chamber of golden stone, the walls adorned with intricate carvings of blossoms and vines. In the center of the room, a stone pedestal rises, upon which is inscribed an intricately layered formation in the Dong Tiang script. The characters seem to pulse with an inner light, and you feel a faint hum of energy in the air around you.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Study the formation',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'affinity',
                    element: 'blossom',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                  {
                    kind: 'affinity',
                    element: 'fist',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                ],
              },
              children: [],
            },
            {
              text: 'Leave the chamber',
              children: [
                {
                  kind: 'text',
                  text: 'There is something about the formation that feels... unknowable to you. Vowing to return later, you leave the chamber.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You approach the formation, your eyes tracing the complex interweaving of characters. The script is beautiful, its lines flowing and shifting in a way that seems almost alive. As you study it, you feel a strange sense of familiarity, as if the characters are speaking to you on a level beyond words. You reach out, your fingers brushing against the stone. Instantly, a surge of energy flows through you, and your mind is filled with a rush of images and sensations. And knowledge.',
        },
        {
          kind: 'unlockTechnique',
          technique: infestedStrike.name,
        },
        {
          kind: 'text',
          text: 'Then, just as suddenly as it arrived, the vision shatters, and you find yourself back in the chamber, your hand still outstretched. The formation before you is gone, leaving behind only a faint shimmer in the air.',
        },
        {
          kind: 'flag',
          flag: blossomRuin1FistTechniqueLearned,
          value: '1',
          global: true,
        },
      ],
    
      position: { x: 0.867, y: 0.426 },
},
    {
      kind: 'custom',
      condition: tapestryTranslated + ' == 1 && ' + blossomRuin1WeaponTechniqueLearned + ' == 0',
      name: 'Silver Chamber',
      icon: silverChamberEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'You enter a chamber of silver stone, the walls adorned with intricate carvings of blossoms and vines. In the center of the room, a stone pedestal rises, upon which is inscribed an intricately layered formation in the Dong Tiang script. The characters seem to pulse with an inner light, and you feel a faint hum of energy in the air around you.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Study the formation',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'affinity',
                    element: 'blossom',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                  {
                    kind: 'affinity',
                    element: 'weapon',
                    amount: maxRealmAffinity['coreFormation'] - 50,
                  },
                ],
              },
              children: [],
            },
            {
              text: 'Leave the chamber',
              children: [
                {
                  kind: 'text',
                  text: 'There is something about the formation that feels... unknowable to you. Vowing to return later, you leave the chamber.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You approach the formation, your eyes tracing the complex interweaving of characters. The script is beautiful, its lines flowing and shifting in a way that seems almost alive. As you study it, you feel a strange sense of familiarity, as if the characters are speaking to you on a level beyond words. You reach out, your fingers brushing against the stone. Instantly, a surge of energy flows through you, and your mind is filled with a rush of images and sensations. And knowledge.',
        },
        {
          kind: 'unlockTechnique',
          technique: ironcladGarden.name,
        },
        {
          kind: 'text',
          text: 'Then, just as suddenly as it arrived, the vision shatters, and you find yourself back in the chamber, your hand still outstretched. The formation before you is gone, leaving behind only a faint shimmer in the air.',
        },
        {
          kind: 'flag',
          flag: blossomRuin1WeaponTechniqueLearned,
          value: '1',
          global: true,
        },
      ],
    
      position: { x: 0.255, y: 0.239 },
},
  ],
};

export const blossomRuin1UnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'As you crest yet another sand dune, an imposing silhouette suddenly looms on the horizon, its angular form a startling contrast to the rolling desert. Approaching closer, you discern a massive stone complex, its walls adorned with faded carvings and strange, twisting symbols that seem to vaguely resemble plants. A palpable aura of ancient power emanates from the structure, the air around it charged with qi that sets your senses on edge.',
  },
  {
    kind: 'unlockLocation',
    location: blossomRuin1.name,
  },
];
