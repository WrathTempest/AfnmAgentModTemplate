import shadowedOasisRuinEmblemIcon from '../../../assets/ui/location/buildings/shadowed-oasis-ruin.png';
import demonicCultivatorBaseSceneImage from '../../../assets/locations/isometric/demonicCultivatorBase.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/demonicCultivatorBase.png';
import bg from '../../../assets/locations/bg/demonicCultivatorBase.png';
import { blossomTextFragments, seenBlossomText } from '../../quests/questFlags';
import { theDefilersPath } from '../../quests/theDefilersPath';
import { demonicAdeptCharacter } from '../../characters/demonic/demonicCultivatorV';
import { demonicDiscipleCharacter } from '../../characters/demonic/demonicCultivatorIV';
import { demonicDisciple } from '../../monsters/coreFormation/demonicDisciple';

export const shadowedOasisFirstVisit = 'shadowedOasisFirstVisit';
export const shadowedOasisTeleportationDiscovered = 'shadowedOasisTeleportationDiscovered';

export const demonicCultivatorBase: GameLocation = {
  locationArt: demonicCultivatorBaseSceneImage,
  name: 'Shadowed Oasis Ruin',
  battleArena: 'oasisClay',
  description:
    'A sprawling complex of weathered stone buildings rises from the desert, its once-grand architecture now eroded by millennia of harsh winds. At its center, a deep depression hints at a long-dried oasis, surrounded by the remnants of elaborate gardens and courtyards.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'Crypt',
  size: 'small',
  position: { x: -3, y: -49 },
  unlocks: [],
  buildings: [
    {
      kind: 'custom',
      condition: shadowedOasisTeleportationDiscovered + ' == 0',
      name: 'Shadowed Oasis Ruin',
      icon: shadowedOasisRuinEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'The oppressive heat of the desert gives way to an unnatural chill as you step into the shadow of the ruins. Wind threads through empty archways, carrying whispers that seem just on the edge of comprehension. Your footsteps echo off worn stone, each sound amplified in the eerie silence, making you acutely aware of your intrusion into this ancient place.',
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${shadowedOasisFirstVisit} == 0`,
              children: [
                {
                  kind: 'flag',
                  flag: shadowedOasisFirstVisit,
                  value: '1',
                  global: true,
                },
                {
                  kind: 'text',
                  text: "As you venture deeper, the ruins seem to close in around you. Crumbling walls loom overhead, their surfaces marred by strange, twisted symbols that make your eyes hurt to look at directly. In the corner of your vision, shadows shift and dance, always disappearing when you turn to face them. The faded murals depicting the oasis's former glory now seem more like warnings, their figures contorted in silent screams. A sudden gust of wind carries the acrid scent of burnt incense and something metallic. Blood? As you suspected, this place is far from abandoned.",
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Cautiously investigate the ruins',
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: 'Heart pounding, you edge deeper into the labyrinth of crumbling structures. Then you freeze. A glint of light caught your eye, a sliver of illumination spilling from beneath a half-collapsed doorway. Pressing your back against the cool stone, you inch closer, the empty howl of the wind slowly giving way to voices.',
                },
                {
                  kind: 'text',
                  text: '"...still can\'t believe you chose the Rise for your proving," one voice says, tinged with a mixture of awe and envy.',
                },
                {
                  kind: 'text',
                  text: '"Had to," the other responds, pride evident in their tone. "The qi there is richer, more potent. Makes the hunt more... rewarding."',
                },
                {
                  kind: 'text',
                  text: 'Then, the wind shifts, and you can almost smell it. The sickening stench of corrupt qi, which can only mean one thing. Demonic cultivators.',
                },
                {
                  kind: 'text',
                  text: "The first voice returns, clear enough that you're certain that they're standing right up against the wall you're pressed against. \"But the Plateau has easier pickings, no? More isolated targets.\"",
                },
                {
                  kind: 'text',
                  text: '"True, but less challenge means slower advancement. Besides, the formation made the journey to the Rise trivial. No need to..." The second voice fades behind a renewed gust of wind.',
                },
                {
                  kind: 'text',
                  text: 'Moments later, the voices return. "...many did you claim? I managed seven before I felt my soul stabilize at the Core Formation realm."',
                },
                {
                  kind: 'text',
                  text: '"Nine," the second voice replies with a chuckle. "Though the last two were... difficult. Nearly got caught by a wandering cultivator. Still, their profane cultivation is no match for the true way."',
                },
                {
                  kind: 'text',
                  text: '"As the progenitor willed it," both voices say in unison, the phrase taking on an almost ritual quality as if it has been repeated countless times.',
                },
                {
                  kind: 'text',
                  text: 'Suddenly, pounding feet precedes a new voice entering the conversation. "Stop reminiscing, you two! Your hands are needed at the formation. The Blood Adept must return, and we cannot risk another backlash."',
                },
                {
                  kind: 'text',
                  text: '"On our way." comes the response, then all three voices move off deeper into the ruins, leaving you in silence.',
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Follow them deeper',
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: "It doesn't take long to find where the group have gone to. The central building of the ruins almost glows with qi, power that spills out into the air in pulsing waves. Voices echo from within, their words muffled and mixed with the dull hum of a formation on the brink of collapse. Sneaking up to the open doorway, you carefully peer inside.",
                },
                {
                  kind: 'text',
                  text: 'The room is a mess of symbols and sigils, each one pulsing with a sickly light that makes your eyes water. In the center, a group of robed figures huddle around a glowing formation etched into the floor. Their chanting fills the air with an eerie resonance, and you feel a prickling sensation on your skin as qi flows into the formation. The man at its center, radiating with a power that easily places him at the peak of the Pillar Creation realm, gestures to the figures surrounding him.',
                },
                {
                  kind: 'speech',
                  character: demonicAdeptCharacter.name,
                  pose: 'stern',
                  text: `"You have dawdled too long. The Grandmaster grows impatient, and demands results. The keystone must be ours! How many centuries, how many millenia have we let the Defiler lock us away from destiny? No more! I must report back, I expect positive results when I return. As the progenitor willed it!"`,
                },
                {
                  kind: 'speech',
                  character: demonicDiscipleCharacter.name,
                  pose: 'shouting',
                  text: `"As the progenitor willed it!" Comes the chorus of replies.`,
                },
                {
                  kind: 'text',
                  text: 'The man at the center of the formation pulls out a seal, and with a flourish, stamps it onto the formation. In an instant, the qi in the room spikes to almost blinding levels before exploding out, sending dust showering from the ancient walls and flinging you sprawling onto your back. As you look up, the man is gone.',
                },
                {
                  kind: 'speech',
                  character: demonicDiscipleCharacter.name,
                  pose: 'shouting',
                  text: `"Who are you?!" Comes a sudden shout, as your eyes drop to meet those of one of the other figures remaining in the room. "Intruder! Get {him/her}!"`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'Your feet quickly bring you back to the central building of the ruins, and the teleportation formation inscribed there. That is surely the secret to the demonic cultivator activity. Yet, just as you are sneaking up, a sudden shout breaks the still air.',
                },
                {
                  kind: 'speech',
                  character: demonicDiscipleCharacter.name,
                  pose: 'shouting',
                  text: `"You again! You will not interfere with our plans!" A demonic cultivator shouts, before a group charge out to face you.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'combat',
          enemies: [demonicDisciple],
          numEnemies: 3,
          victory: [],
          defeat: [
            {
              kind: 'text',
              text: 'Scrambling away, you barely manage to lose the demonic cultivators in the maze of half-collapsed walls.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          kind: 'text',
          text: 'The final demonic cultivator falls, their body disintegrating as the unleashed chaotic qi within them tears their physical form to shreds. Which means that the strange formation is finally yours to inspect.',
        },
        {
          kind: 'text',
          text: "Entering the room and looking around, you can't help but marvel at the spectacular craftsmanship that went into its construction. The formation is a masterpiece of complexity, each sigil and symbol interlocking with the next in a dance of power that you can almost feel humming beneath your skin. The seal that the Adept used is still visible, a faint after-image of the power that was unleashed. A transport seal, you are sure of it. But where does it lead?",
        },
        {
          kind: 'text',
          text: 'Still, the formation is not without its dangers. Evidently, this is part of how the demonic cultivators are managing to infest the wastes, and leaving it intact would be foolish. With a heavy heart, you pull out a tool and slash right through the formation, sending twisting filaments of qi flickering out as the formation discharges and collapses into inertness.',
        },
        {
          kind: 'text',
          text: "As the formation's energy dissipates, you notice something peculiar. Faint lines of qi, almost invisible to the naked eye, stretch out from the ruined formation. They pulse weakly, like the last beats of a dying heart, reaching towards the horizon in several directions. And the strongest of those tendrils shot east. Far, far to the east.",
        },
        {
          kind: 'text',
          text: "Realization dawns on you. The demonic cultivators. The demonic sect. The plague on the land you've heard stories about for your entire life. The scourge that no one ever seemed to truly be able to stamp out. Here is a clue to find their source. Here is a path to follow, to end their threat once and for all. Yet, east is not enough direction to go off. You need more, more clues, more formations. With enough, you can pinpoint their home and strike them in their heart. Maybe the other places the demonic cultivators have shown up is a good candidate to investigate? If you can shatter just two more of these formations, you can certainly identify their source.",
        },
        {
          kind: 'quest',
          quest: theDefilersPath.name,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: seenBlossomText,
              children: [
                {
                  kind: 'text',
                  text: "As you turn to leave, something catches your eye. Amidst the debris scattered by your battle, a small, metallic object glints in the dim light. Curious, you bend down to examine it. It's an ancient fragment, its surface etched with intricate, floral script that is instantly familiar. The script of the Withered Bloom Ruin. You carefully pocket the fragment, it will surely help with deciphering the ancient script.",
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: "As you turn to leave, something catches your eye. Amidst the debris scattered by your battle, a small, metallic object glints in the dim light. Curious, you bend down to examine it. It's a ancient fragment, its surface etched with intricate, floral script unlike anything you've seen before. It is beautiful, and ancient, and surely of interest to someone. Carefully pocketing it, you make a mental note to find out more about it later.",
                },
              ],
            },
          ],
        },
        {
          kind: 'flag',
          flag: blossomTextFragments,
          value: `${blossomTextFragments} + 1`,
          global: true,
        },
        {
          kind: 'flag',
          flag: shadowedOasisTeleportationDiscovered,
          value: '1',
          global: true,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'demonicCultivatorBaseCompleted',
        },
        {
          kind: 'text',
          text: 'With the formation destroyed and the fragment in hand, you leave the ruins behind, the wind carrying the echoes of your footsteps away into the desert.',
        },
      ],
    
      position: { x: 0.5730348462008048, y: 0.5312205752839848 },
},
  ],
};

export const demonicCultivatorBaseUnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: "As you navigate the endless dunes, a vast silhouette emerges from the heat haze, its crumbling towers a testament to some long-lost civilization. Drawing closer, you notice faint wisps of smoke rising from within the ruin's depths, and catch fleeting shadows darting between distant archways. The air grows thick with an unsettling mixture of ancient power and recent disturbance, leaving you with the distinct impression that these ruins are far from abandoned.",
  },
  {
    kind: 'unlockLocation',
    location: demonicCultivatorBase.name,
  },
];
