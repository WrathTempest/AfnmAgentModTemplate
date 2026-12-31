import clockworkForgeRuinEmblemIcon from '../../../assets/ui/location/buildings/clockwork-forge-ruin.png';
import puppetFactorySceneImage from '../../../assets/locations/isometric/puppetFactory.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/puppetFactory.png';
import bg from '../../../assets/locations/bg/puppetFactory.png';
import assemblyHall from '../../../assets/locations/bg/puppetFoundry.png';
import { azuriteAutomaton } from '../../monsters/coreFormation/azuriteAutomaton';
import { sealedAzuriteBulwark } from '../../monsters/coreFormation/sealedAzuriteBulwark';
import { maxRealmAffinity } from '../../../util/maxRealmAffinity';
import { createQuestionAnswerList } from '../../../util/createQuestionAnswerList';
import { azuriteOverseer } from '../../monsters/coreFormation/azuriteOverseer';
import {
  chromaticCrystalIV,
  crystalsIVMap,
  crystalsVMap,
  chromaticCrystalV,
  shadowCrystalV,
  crystalsVIMap,
  chromaticCrystalVI,
  shadowCrystalVI,
  delveCrystalVI,
} from '../../items/technique/crystal';
import {
  attunedPuppetBlood,
  attunedPuppetBlossom,
  attunedPuppetCelestial,
  attunedPuppetChromatic,
  attunedPuppetCloud,
  attunedPuppetFist,
  attunedPuppetWeapon,
} from '../../items/artefacts/attunedPuppet';
import {
  ascendedPuppetBlood,
  ascendedPuppetBlossom,
  ascendedPuppetCelestial,
  ascendedPuppetChromatic,
  ascendedPuppetCloud,
  ascendedPuppetFist,
  ascendedPuppetWeapon,
  ascendedPuppetShadow,
} from '../../items/artefacts/ascendedPuppet';
import {
  flourishingPuppetBlood,
  flourishingPuppetBlossom,
  flourishingPuppetCelestial,
  flourishingPuppetChromatic,
  flourishingPuppetCloud,
  flourishingPuppetFist,
  flourishingPuppetWeapon,
  flourishingPuppetShadow,
  flourishingPuppetSoul,
} from '../../items/artefacts/flourishingPuppet';
import { ArtefactItem, TechniqueCrystalItem } from '../../../types/item';
import { artefactBlankMap } from '../../items/material/artefactBlank';
import { pressureEssenceCrystal } from '../../items/material/pressureEssenceCrystal';
import { coreZongshiIngot, zongshiIngot } from '../../items/material/zongshiIngot';
import { fractureResonanceCore } from '../../items/material/fractureResonanceCore';
import { hardBone } from '../../items/material/bone';
import { clockworkForgeRuinsName, puppetFoundryName } from '../locationNames';
import { puppetCore } from '../../items/trophies/puppetCore';
import { orichalcumIngot } from '../../items/material/orichalcumIngot';
import { eonGlass } from '../../items/material/eonGlass';
import {
  puppetFactoryUpgrade,
  puppetFactoryUpgradeCompleted,
} from '../../quests/coreFormationLocations/puppetFactoryUpgradeQuest';
import { realms } from '../../../types';
import {
  puppetFactoryExpansionCompleted,
  puppetFactoryExpansionDiscovered,
  puppetFactoryExpansionDiscoverySteps,
} from '../../quests/coreFormationLocations/puppetFactoryExpansionQuest';

export const puppetFactoryDiscovered = 'puppetFactoryDiscovered';
export const puppetConstructed = 'puppetConstructed';

export const puppetFactoryPuppetReady = 'puppetFactoryPuppetReady';
export const puppetFactoryLifeFlourishingFrame = 'puppetFactoryLifeFlourishingFrame';
export const puppetFactoryUnlocked = 'puppetFactoryUnlocked';
export const puppetFactoryUpgradeDiscovered = 'puppetFactoryUpgradeDiscovered';

const puppetCoreTaken = 'puppetCoreTaken';

export const puppetFoundry: GameLocation = {
  name: puppetFoundryName,
  displayName: clockworkForgeRuinsName,
  battleArena: 'furnaceHall',
  description: '',
  image: assemblyHall,
  icon: 'none',
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'StoneVault',
  size: 'small',
  position: { x: 0, y: 0 },
  unlocks: [],
  worldMap: { generation: 'ignore' },
};

export const puppetFactoryDoorPassed = 'puppetFactoryDoorPassed';
const puppetFactoryDoorSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'As you draw closer, the true scale of the complex becomes apparent. What once might have been mistaken for ordinary ruins reveals itself as a technological marvel - a dilapidated Azurite factory. The very air seems to hum with dormant power, as if the sands of time had merely put the great machines to sleep, rather than destroyed them.',
  },
  {
    kind: 'text',
    text: 'The entrance looms before you, a massive door etched with intricate patterns that seem to shift and move in the heat-warped air. Scenes of mechanical wonders dance across its surface. Armies of metal puppets, weapons that flew through the air and struck down legions of foes, and cities ticking with twisted clockwork and machinery.',
  },
  {
    kind: 'text',
    text: "Peering inside through gaps in the ancient structure, you catch glimpses of humanoid figures standing motionless in the shadows. Puppets, the automated weapons of the Azurite Empire, their metallic bodies gleaming dully in the faint light filtering through cracks in the ceiling. Dust motes dance in the air around them, undisturbed for centuries until your arrival. If you want to venture further, you'll need a strategy to deal with these slumbering sentinels.",
  },
  {
    kind: 'text',
    text: "You've heard stories of these places, automated defences designed to protect the secrets of the ancient empire. The puppets are exposed in those tight corridors, ripe for the picking, but doing so with surely awake the sleeping formations within. Instead, you can lure the puppets out and face them in the sand, fight them away from the ruin but risk being surrounded and overwhelmed. Either approach you take, you'll need to be prepared for a fight.",
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Lure the puppets out and defeat them in combat',
        children: [
          {
            kind: 'text',
            text: 'You decide to draw the puppets out. A stone, tossed through the crack in the door with every iota of force your realm can muster, explodes into dust on the metallic skull of the closest puppet.',
          },
          {
            kind: 'text',
            text: 'That attracts their attention. The puppets eyes flicker to life, glowing with an eerie blue light. With a chorus of creaking joints and whirring gears, they begin to move, then begin to charge, bursting out the door and racing through the sand towards you.',
          },
          {
            kind: 'combat',
            enemies: [
              azuriteAutomaton,
              azuriteAutomaton,
              azuriteAutomaton,
              azuriteAutomaton,
              azuriteAutomaton,
            ],
            victory: [
              {
                kind: 'text',
                text: 'As the last puppet falls to the sand with a resounding crash, a hushed silence descends over the ruins. The desert wind whispers through the newly made scrap, carrying with it the acrid scent of ozone and heated metal. You stand amidst the fallen guardians, your chest heaving from the exertion of the battle. The way inside now lies open.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The puppets prove too formidable, their ancient designs a testament to the Azurite Empire's technological prowess. Battered and exhausted, you're forced to retreat, the glowing eyes of the guardians watching your departure.",
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
      {
        text: 'Destroy the puppets from afar',
        children: [
          {
            kind: 'text',
            text: 'You opt for a more aggressive approach. Channelling your qi into a devastating long-range assault, you unleash a roaring spray of attacks that streak through, leaving trails of shimmering energy as they slam into the unsuspecting puppets. The cacophony of destruction echoes across the ruins as the mechanical guardians are reduced to scrap.',
          },
          {
            kind: 'text',
            text: 'However, the commotion has not gone unnoticed.',
          },
          {
            kind: 'text',
            text: 'Alarms blare from within the ruin, their urgent wailing a stark contrast to the previous silence. The ground beneath your feet trembles as ancient machinery whirs to life. A spray of metal shards boils from previously-sealed vents above the door, pouring down to reform into weaponry. With a grinding screech, the main door begins to close, threatening to seal you out permanently. You have moments to act before the factory becomes an impenetrable fortress once more.',
          },
          {
            kind: 'combat',
            enemies: [sealedAzuriteBulwark],
            victory: [
              {
                kind: 'text',
                text: 'With a final, thunderous blow, you breach the closing door. The defence system sparks and sputters, its mechanisms finally giving out after centuries of dormancy. A shower of sparks rains down as systems overload and fail throughout the complex. The cacophony of battle fades, replaced by the soft pings of cooling metal and the distant echo of falling debris.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The defence system proves too robust, its ancient technologies still formidable after all this time. Smoke rising from your singed clothing, you're forced to retreat and regroup.",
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
  { kind: 'location', location: puppetFoundry.name },
  {
    kind: 'text',
    text: 'With the immediate threats neutralized, you stand at the threshold of the Azurite factory. The vast, shadowy interior beckons, a cathedral of metal and machinery stretching out before you. Cool air wafts from within, carrying the scents of oil, ozone, and the unmistakable tang of ancient power. Motes of dust dance in shafts of light that pierce the gloom, highlighting the complex gears and conduits that line the walls and ceiling.',
  },
  {
    kind: 'text',
    text: 'Your footsteps echo as you step inside, the sound swallowed by the immensity of the space. Rows of dormant machines stretch into the darkness, their purpose long forgotten but their presence still imposing. Faint lights blink on control panels, hinting at systems still alive after all this time. The air thrums with potential, as if the entire factory is holding its breath, waiting to reveal its secrets.',
  },
  {
    kind: 'text',
    text: "As the entrance seals behind you with a soft hiss, you can't help but feel a mix of awe and trepidation. You stand at the precipice of discovery, poised to uncover knowledge lost for centuries. Whatever challenges lie ahead, whatever marvels or dangers await in the depths of this mechanical labyrinth, one thing is certain - your journey into the heart of the Azurite Empire's legacy has only just begun.",
  },
];

export const puppetFactoryPowerPuzzlePassed = 'puppetFactoryPowerPuzzleSteps';
const puppetFactoryPowerPuzzleSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'As you venture deeper into the Azurite factory, the air grows thick with the scent of old metal and dormant energy. The silence is oppressive, broken only by the soft echo of your footsteps and the occasional creak of settling machinery. Shafts of light pierce through cracks in the ceiling, illuminating swirling eddies of dust that dance in the stale air. Massive gears and intricate mechanisms line the walls, frozen in time like mechanical fossils. You pass by rows of silent assembly lines, and you can almost hear the phantom echoes of the bustling activity that once filled these halls. Silver arms hang limp, their joints stiff with corrosion, while half-finished automata stare lifelessly from workbenches, their creation interrupted by the fall of an empire.',
  },
  {
    kind: 'text',
    text: 'Eventually, you find yourself in what appears to be a central control room. The curved walls are lined with dust-covered panels that stretch from floor to ceiling, their buttons and levers untouched for centuries. In the center of the chamber stands a peculiar console, its design a stark contrast to the angular machinery surrounding it. However, its surface is corroded and broken, revealing a fitfully flickering formation within. And beneath those, you see more complex formations intricately woven together.',
  },
  {
    kind: 'text',
    text: 'It is clear that to reawaken the complex you will need to bring these formations back to life.',
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'puppetFactoryFormation',
    displayName: 'Power Console',
    layout: `
  .    o2 o5 o2 .
  .    .  .  .  .
  o3:< .  .  .  o3:>
  .    s2 s5 s2 .
`,
    pool: {
      nodes: [
        { nodeId: 'splitTwo', count: 3 },
        { nodeId: 'mergeTo5', count: 3 },
        { nodeId: 'forkLeft', count: 3 },
        { nodeId: 'forkRight', count: 3 },
        { nodeId: 'pivotHalve', count: 3 },
      ],
      glyphs: [],
    },
    winCondition: [
      { glyph: 'o3', minActivated: 2 },
      { glyph: 'o2', minActivated: 2 },
      { glyph: 'o5', minActivated: 1 },
    ],
    success: [
      {
        kind: 'text',
        text: 'With a final, precise adjustment, the console hums to life. Brilliant arcs of qi dance between the ancient formation lines, coalescing into pulsing streams that race along hidden conduits throughout the factory.',
      },
      {
        kind: 'text',
        text: 'A wave of activation sweeps through the facility. Lights flicker on in a cascading sequence, banishing the shadows that have ruled here for centuries. As they do, the true scale and complexity of the Azurite factory reveals itself. Belts begin to move, their rhythmic clanking echoing through the halls. Metal arms flex and test their joints, performing an eerie mechanical ballet. In the distance, you hear the unmistakable roar of a great forge awakening, its heat already beginning to permeate the cool air.',
      },
      {
        kind: 'text',
        text: "But amidst the awe-inspiring reactivation, a note of warning creeps in. Alarms begin to wail in distant parts of the facility, and some of the lights flash an angry red-tinged glare. Your success in bringing the factory back online has not gone unnoticed. The facility's security systems, dormant but not dead, have begun to stir.",
      },
      {
        kind: 'text',
        text: "You steady yourself and follow the clattering machinery toward the factory's inner chambers. Its waking defenses stand between you and the designs the Azurite Empire left behind.",
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'Trying not the scream out in frustration, you turn and leave the console, the formation still flickering with an uncertain light.',
      },
      {
        kind: 'exit',
      },
    ],
  },
];

export const puppetFactoryOverseerPassed = 'puppetFactoryOverseerPassed';
const puppetFactoryOverseerSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'The reactivated factory thrums with newfound energy as you make your way deeper into its heart. The air grows warmer, heavy with the scent of heated metal and ozone. Sparks dance along conduits overhead, and the rhythmic clanking of newly awakened machinery echoes through the corridors.',
  },
  {
    kind: 'text',
    text: "As you round a corner, you're confronted by a sight that takes your breath away. Before you stretches an immense circular chamber, easily hundreds of meters across. The domed ceiling far above is a masterpiece of interlocking gears and pulsing energy conduits, all centering on a colossal inverted spire that descends from the apex, culminating in an intricate frame within which hangs a half-complete puppet. A device of immense rarity, ripe for the taking. Well, if it wasn't for the hulking giant of metal and crystal that stands guard before it.",
  },
  {
    kind: 'text',
    text: '"AZ- AZ- AZZZZZ." It screeches in a voice of tortured metal. "DESIGNATION AZZURITE? INITIATE? INTRUDER? AZZURITE? AZZURITE?"',
  },
  {
    kind: 'text',
    text: 'Evidently, the years have not been kind to this thing.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Approach the giant',
        condition: {
          kind: 'affinity',
          element: 'weapon',
          amount: maxRealmAffinity['coreFormation'] - 100,
        },
        children: [
          {
            kind: 'text',
            text: 'Slowly, cautiously, you approach the giant. Its eyes flicker with a strange light, scanning you with an intensity that makes your skin tingle. The air crackles with energy, and you can feel the weight of centuries of artificial hostility bearing down upon you.',
          },
          {
            kind: 'text',
            text: '"YOU ARE AZURITE. CONFIRMED. ORDERS."',
          },
          ...createQuestionAnswerList(
            'questions',
            [
              {
                question: `"What is this place?"`,
                answer: [
                  {
                    kind: 'text',
                    text: '"MANUFACTORY. ATTUNED PUPPET CREATION. RESONANCE WITH THE OLD TECHNIQUES."',
                  },
                ],
              },
              {
                question: `"What are you?"`,
                answer: [
                  {
                    kind: 'text',
                    text: '"GUARDIAN. OVERSEER. SECRETS MUST BE PROTECTED."',
                  },
                ],
              },
              {
                question: `"Can I take that puppet?"`,
                answer: [
                  {
                    kind: 'text',
                    text: '"NEGATIVE. PUPPET INCOMPLETE. REQUIRES ATTUNEMENT CRYSTAL."',
                  },
                ],
              },
            ],
            {
              question: `"Shutdown"`,
              answer: [
                {
                  kind: 'text',
                  text: "Immediately, the giant's eyes dim, and its posture relaxes. Then, like a great tree, it collapses forward and is dashed to pieces on the hard ground.",
                },
              ],
            },
          ),
        ],
      },
      {
        text: 'Attack the giant',
        children: [
          {
            kind: 'text',
            text: `As you approach, the giant's eyes flicker with a strange light, scanning you with an intensity that makes your skin tingle. The air crackles with energy, and you can feel the weight of centuries of artificial hostility bearing down upon you.`,
          },
          {
            kind: 'text',
            text: `"INTRUDER DETECTED! ELIMINATING THREAT!" It roars, and with great lumbering steps charges towards you.`,
          },
          {
            kind: 'combat',
            enemies: [azuriteOverseer],
            victory: [
              {
                kind: 'text',
                text: 'With a final, resounding blow, the giant collapses to the ground, its crystal core shattering into a thousand glittering shards. The chamber falls silent, the echoes of battle fading into the still air.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The giant's attacks are too great for you to handle, and you are forced to flee.",
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
      {
        text: 'Leave the giant in peace',
        children: [
          {
            kind: 'text',
            text: 'You decide to leave the giant in peace for now.',
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
  {
    kind: 'analytics',
    type: 'progression',
    eventName: 'puppetFactoryCompleted',
  },
  {
    kind: 'text',
    text: 'Finally, you stand before the incomplete puppet. Its metal frame gleams with a dull sheen, dusty and covered in a thin layer of grime. Reaching up, you polish away the dirt, revealing intricate patterns inlaid into the surface. Formations, to channel and transform qi into some unknown form. You continue to clean and follow the formations, tracing them through the creature until you arrive at the center, the core. A empty space, waiting for a crystal to be placed within.',
  },
  {
    kind: 'text',
    text: 'Sadly, however, the years have not been kind to this puppet either. Many of the formations lie deformed or broken. The puppet in its current state is little more than a useless lump of spare parts. If you want to construct a puppet of your own, you will need to construct a new one from new materials. Pulling the puppet from its cradle, you quickly dismantle it, storing the parts in your spatial ring for later use.',
  },
  {
    kind: 'addMultipleItem',
    items: [
      {
        item: {
          name: pressureEssenceCrystal.name,
        },
        amount: '1',
      },
      {
        item: {
          name: zongshiIngot.name,
        },
        amount: '5',
      },
    ],
  },
  {
    kind: 'flag',
    flag: puppetFactoryPuppetReady,
    value: '0',
    global: true,
  },
];

const produceElementChoice = (
  name: string,
  crystal: TechniqueCrystalItem,
  puppet: ArtefactItem,
): { item: string; children: EventStep[] } => {
  return {
    item: crystal.name,
    children: [
      {
        kind: 'text',
        text: 'You insert the crystal into the core of the puppet, and step back.',
      },
      {
        kind: 'removeItem',
        item: {
          name: crystal.name,
        },
        amount: '1',
      },
      {
        kind: 'text',
        text: 'A few moments of silence go by, then the puppet whirs into life. Its joints creak and groan as it stands, then it turns to you, its eyes glowing with a fierce light. It bows, then stands at attention, awaiting your command.',
      },
      {
        kind: 'addItem',
        item: {
          name: puppet.name,
          hiddenPotential: puppet.realm === 'any' ? 0 : realms.indexOf(puppet.realm),
        },
        amount: '1',
      },
      {
        kind: 'flag',
        flag: puppetFactoryPuppetReady,
        value: '0',
        global: true,
      },
      {
        kind: 'flag',
        flag: puppetFactoryLifeFlourishingFrame,
        value: '0',
        global: true,
      },
      {
        kind: 'flag',
        flag: puppetConstructed,
        value: '1',
        global: true,
      },
      {
        kind: 'flag',
        flag: 'puppetBuilt_' + name.toLowerCase(),
        value: '1',
        global: true,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: `puppetBuilt_blood == 1 && puppetBuilt_blossom == 1 && puppetBuilt_cloud == 1 && puppetBuilt_celestial == 1 && puppetBuilt_fist == 1 && puppetBuilt_weapon == 1 && ${puppetCoreTaken} == 0`,
            children: [
              {
                kind: 'text',
                text: 'As you claim the puppet, a creak sounds from the machinery to your side. Suddenly, with a clank, a core rolls out and drops before you, glowing with powerful qi.',
              },
              {
                kind: 'addItem',
                item: {
                  name: puppetCore.name,
                },
                amount: '1',
              },
              {
                kind: 'flag',
                flag: puppetCoreTaken,
                value: '1',
                global: true,
              },
            ],
          },
        ],
      },
      {
        kind: 'analytics',
        type: 'progression',
        eventName: 'puppetConstructed_' + name.toLowerCase(),
      },
      {
        kind: 'text',
        text: "With the puppet removed, you sense a shift in the air. The factory's systems begin to hum with renewed vigour, and the lights grow brighter. The forge in the distance roars to life, its heat radiating through the chamber. You know that if you bring enough materials, the manufactory can produce another.",
      },
    ],
  };
};

const choosePuppetSteps: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${puppetFactoryExpansionCompleted} == 1 && ${puppetFactoryLifeFlourishingFrame} == 1`,
        children: [
          {
            kind: 'text',
            text: "You open the finished puppet's chest guard. The channels you designed run through its frame to the crystal socket, their edges clean and deep.",
          },
          {
            kind: 'giveItem',
            description: 'Select a technique crystal (VI) to attune the Life Flourishing puppet',
            itemNames: [
              ...Object.values(crystalsVIMap).map((crystal) => crystal.name),
              chromaticCrystalVI.name,
              shadowCrystalVI.name,
              delveCrystalVI.name,
            ],
            branches: [
              produceElementChoice('Blood', crystalsVIMap.blood, flourishingPuppetBlood),
              produceElementChoice('Blossom', crystalsVIMap.blossom, flourishingPuppetBlossom),
              produceElementChoice('Cloud', crystalsVIMap.cloud, flourishingPuppetCloud),
              produceElementChoice(
                'Celestial',
                crystalsVIMap.celestial,
                flourishingPuppetCelestial,
              ),
              produceElementChoice('Fist', crystalsVIMap.fist, flourishingPuppetFist),
              produceElementChoice('Weapon', crystalsVIMap.weapon, flourishingPuppetWeapon),
              produceElementChoice('Chromatic', chromaticCrystalVI, flourishingPuppetChromatic),
              produceElementChoice('Shadow', shadowCrystalVI, flourishingPuppetShadow),
              produceElementChoice('Soul', delveCrystalVI, flourishingPuppetSoul),
            ],
            cancel: [
              {
                kind: 'text',
                text: 'You close the chest guard and leave the frame in its cradle until you have a crystal ready.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
      {
        condition: `${puppetFactoryUpgradeCompleted} == 1`,
        children: [
          {
            kind: 'text',
            text: 'You stand before a gleaming, yet incomplete puppet. Formations line its surface, waiting to be attuned with the right materials, ready to unleash the potential locked within an attuned crystal. The only question remains is, what kind of puppet will you create?',
          },
          {
            kind: 'giveItem',
            description: "Select a technique crystal (V) to be inserted into the puppet's core",
            itemNames: [
              ...Object.values(crystalsVMap).map((crystal) => crystal.name),
              chromaticCrystalV.name,
              shadowCrystalV.name,
              ...Object.values(crystalsIVMap).map((crystal) => crystal.name),
              chromaticCrystalIV.name,
            ],
            branches: [
              produceElementChoice('Blood', crystalsVMap.blood, ascendedPuppetBlood),
              produceElementChoice('Blossom', crystalsVMap.blossom, ascendedPuppetBlossom),
              produceElementChoice('Cloud', crystalsVMap.cloud, ascendedPuppetCloud),
              produceElementChoice('Celestial', crystalsVMap.celestial, ascendedPuppetCelestial),
              produceElementChoice('Fist', crystalsVMap.fist, ascendedPuppetFist),
              produceElementChoice('Weapon', crystalsVMap.weapon, ascendedPuppetWeapon),
              produceElementChoice('Chromatic', chromaticCrystalV, ascendedPuppetChromatic),
              produceElementChoice('Shadow', shadowCrystalV, ascendedPuppetShadow),
              produceElementChoice('Blood', crystalsIVMap.blood, attunedPuppetBlood),
              produceElementChoice('Blossom', crystalsIVMap.blossom, attunedPuppetBlossom),
              produceElementChoice('Cloud', crystalsIVMap.cloud, attunedPuppetCloud),
              produceElementChoice('Celestial', crystalsIVMap.celestial, attunedPuppetCelestial),
              produceElementChoice('Fist', crystalsIVMap.fist, attunedPuppetFist),
              produceElementChoice('Weapon', crystalsIVMap.weapon, attunedPuppetWeapon),
              produceElementChoice('Chromatic', chromaticCrystalIV, attunedPuppetChromatic),
            ],
            cancel: [
              {
                kind: 'text',
                text: 'You decide to step back and leave the puppet for now.',
              },
              {
                kind: 'exit',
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
            text: 'You stand before a gleaming, yet incomplete puppet. Formations line its surface, waiting to be attuned with the right materials, ready to unleash the potential locked within an attuned crystal. The only question remains is, what kind of puppet will you create?',
          },
          {
            kind: 'giveItem',
            description: "Select a technique crystal (IV) to be inserted into the puppet's core",
            itemNames: [
              ...Object.values(crystalsIVMap).map((crystal) => crystal.name),
              chromaticCrystalIV.name,
            ],
            branches: [
              produceElementChoice('Blood', crystalsIVMap.blood, attunedPuppetBlood),
              produceElementChoice('Blossom', crystalsIVMap.blossom, attunedPuppetBlossom),
              produceElementChoice('Cloud', crystalsIVMap.cloud, attunedPuppetCloud),
              produceElementChoice('Celestial', crystalsIVMap.celestial, attunedPuppetCelestial),
              produceElementChoice('Fist', crystalsIVMap.fist, attunedPuppetFist),
              produceElementChoice('Weapon', crystalsIVMap.weapon, attunedPuppetWeapon),
              produceElementChoice('Chromatic', chromaticCrystalIV, attunedPuppetChromatic),
            ],
            cancel: [
              {
                kind: 'text',
                text: 'You decide to step back and leave the puppet for now.',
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
];

const puppetFactoryUpgradeDiscoverySteps: EventStep[] = [
  {
    kind: 'text',
    text: 'As you work within the factory, your movements send up clouds of metallic dust that catch the light filtering through cracks in the ceiling above. The scent of ancient oils mingles with the sharp tang of corroded metal, while beneath your feet, the floor vibrates with an almost imperceptible rhythm. Not quite mechanical, not quite natural. Something stirs in your cultivation base, a faint recognition that sets your spiritual senses on edge.',
  },
  {
    kind: 'text',
    text: 'Pausing in your work, you press your palm against the wall, feeling the cold metal warm beneath your touch. There, threading through the restored machinery like veins of silver fire, are formation lines far more intricate than those powering the puppet assembly. Your realm grants you the clarity to perceive what lesser cultivators would miss. These patterns pulse with a complexity that makes your breath catch. Standing, your previous work forgotten, you follow the lines deeper into the workshop.',
  },
  {
    kind: 'text',
    text: 'Excitement grows within you as you discover they converge beneath the main factory floor. A vast-yet-concealed workshop, hidden from all but the most perceptive eyes. You immediately recognize the sophistication of the damaged arrays. These are Nine-Fold Resonance Matrices, formations that layer nine separate qi circulation patterns into a single unified construct. An ancient technique, barely used in the modern era due to its complexity and cost to set up. Yet, it has its advantages in sheer robustness, evidenced by it having survived so many millennia.',
  },
  {
    kind: 'text',
    text: "Yet, even expertly formed formations such as these evidently cannot withstand the ravages of time. They sit dull and lifeless, broken in subtle ways you cannot quite determine. Yet you feel the potential they could hold. If you aren't mistaken, repairing these could allow you to form puppets of a power you can barely dream of. You just need to know what they were made from.",
  },
  {
    kind: 'flag',
    flag: puppetFactoryUpgradeDiscovered,
    value: '1',
    global: true,
  },
  {
    kind: 'quest',
    quest: puppetFactoryUpgrade.name,
  },
];

const createPuppetUpgradedSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'You approach the transformed manufactory, its upgraded systems humming with power that makes the air itself shimmer. The crude intake of before has been replaced by an elegant crystalline aperture that pulses with inner light.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Insert the materials',
        condition: {
          kind: 'multiple',
          conditions: [
            {
              kind: 'item',
              item: {
                name: artefactBlankMap.pillarCreation.name,
              },
              amount: 1,
            },
            {
              kind: 'item',
              item: {
                name: orichalcumIngot.name,
              },
              amount: 10,
            },
            {
              kind: 'item',
              item: {
                name: eonGlass.name,
              },
              amount: 3,
            },
          ],
        },
        children: [
          {
            kind: 'text',
            text: 'The crystalline aperture accepts the materials with reverent precision, each component dissolving into streams of pure essence that flow through conduits of impossible complexity.',
          },
          {
            kind: 'removeItem',
            item: {
              name: artefactBlankMap.pillarCreation.name,
            },
            amount: '1',
          },
          {
            kind: 'removeItem',
            item: {
              name: orichalcumIngot.name,
            },
            amount: '10',
          },
          {
            kind: 'removeItem',
            item: {
              name: eonGlass.name,
            },
            amount: '3',
          },
          {
            kind: 'text',
            text: 'Then, with a great whirring and clanking, the manufactory comes to life. The gears turn, the pistons pump. Sparks fly, steam hisses, and the air fills with the scent of hot metal and ozone. You follow it through, watching with fascination as the materials are slowly shaped and formed along the guide of the formations within, a puppet taking form before your eyes.',
          },
          {
            kind: 'flag',
            flag: puppetFactoryPuppetReady,
            value: '1',
            global: true,
          },
        ],
      },
      {
        text: 'Leave the enhanced manufactory',
        children: [
          {
            kind: 'text',
            text: 'You step back from the transformed machinery, its crystalline light reflecting infinite possibilities in your eyes.',
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
];

const createPuppetExpandedSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'You check the new channels around the power console. All eleven additional output glyphs hold their light as you open the intake for another puppet frame.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Build a Life Flourishing puppet frame',
        condition: {
          kind: 'multiple',
          conditions: [
            { kind: 'item', item: { name: artefactBlankMap.lifeFlourishing.name }, amount: 1 },
            { kind: 'item', item: { name: coreZongshiIngot.name }, amount: 10 },
            { kind: 'item', item: { name: fractureResonanceCore.name }, amount: 3 },
          ],
        },
        children: [
          {
            kind: 'removeItem',
            item: { name: artefactBlankMap.lifeFlourishing.name },
            amount: '1',
          },
          { kind: 'removeItem', item: { name: coreZongshiIngot.name }, amount: '10' },
          { kind: 'removeItem', item: { name: fractureResonanceCore.name }, amount: '3' },
          {
            kind: 'text',
            text: 'You feed the blank, ingots, and cores into the intake. Heat presses against your face as the forge softens the metal. The assembly arms draw it into plates and joints, and the engraving arm follows with the channels you designed. When the last cut is finished, you lower the frame into its cradle.',
          },
          { kind: 'flag', flag: puppetFactoryLifeFlourishingFrame, value: '1', global: true },
          { kind: 'flag', flag: puppetFactoryPuppetReady, value: '1', global: true },
        ],
      },
      {
        text: 'Use the Pillar Creation workshop',
        children: createPuppetUpgradedSteps,
      },
      {
        text: 'Leave the manufactory',
        children: [{ kind: 'exit' }],
      },
    ],
  },
];

const createPuppetSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'You approach the great machines that wind through the manufactory, their gears and pistons churning with a rhythmic precision that speaks of ancient craftsmanship. There is an intake beside the start of the intricately linked machinery, one that evidently takes a very specific collection of materials.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Insert the materials',
        condition: {
          kind: 'multiple',
          conditions: [
            {
              kind: 'item',
              item: {
                name: artefactBlankMap.coreFormation.name,
              },
              amount: 1,
            },
            {
              kind: 'item',
              item: {
                name: pressureEssenceCrystal.name,
              },
              amount: 4,
            },
            {
              kind: 'item',
              item: {
                name: zongshiIngot.name,
              },
              amount: 20,
            },
            {
              kind: 'item',
              item: {
                name: hardBone.name,
              },
              amount: 25,
            },
          ],
        },
        children: [
          {
            kind: 'text',
            text: 'One by one, you feed the materials into the machine.',
          },
          {
            kind: 'removeItem',
            item: {
              name: artefactBlankMap.coreFormation.name,
            },
            amount: '1',
          },
          {
            kind: 'removeItem',
            item: {
              name: pressureEssenceCrystal.name,
            },
            amount: '4',
          },
          {
            kind: 'removeItem',
            item: {
              name: zongshiIngot.name,
            },
            amount: '20',
          },
          {
            kind: 'removeItem',
            item: {
              name: hardBone.name,
            },
            amount: '25',
          },
          {
            kind: 'text',
            text: 'Then, with a great whirring and clanking, the manufactory comes to life. The gears turn, the pistons pump. Sparks fly, steam hisses, and the air fills with the scent of hot metal and ozone. You follow it through, watching with fascination as the materials are slowly shaped and formed along the guide of the formations within, a puppet taking form before your eyes.',
          },
          {
            kind: 'flag',
            flag: puppetFactoryPuppetReady,
            value: '1',
            global: true,
          },
        ],
      },
      {
        text: 'Leave the manufactory',
        children: [
          {
            kind: 'text',
            text: 'You decide to leave the manufactory for now.',
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
];

export const puppetFactory: GameLocation = {
  locationArt: puppetFactorySceneImage,
  name: clockworkForgeRuinsName,
  battleArena: 'furnaceHall',
  description:
    'Rust-streaked metal spires and partially collapsed domes punctuate the desert landscape, their geometric forms a stark contrast to the organic shapes of the dunes. Gears of impossible size protrude from the sand, hinting at the complex machinery that once churned within these silent halls.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'WindsweptRuins',
  size: 'small',
  position: { x: -33, y: -139 },
  unlocks: [],
  buildings: [
    {
      kind: 'custom',
      name: 'Clockwork Forge Ruin',
      icon: clockworkForgeRuinEmblemIcon,
      condition: `1`,
      eventSteps: [
        {
          kind: 'flag',
          flag: puppetFactoryUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryDoorPassed} == 0`,
              children: [
                ...puppetFactoryDoorSteps,
                {
                  kind: 'flag',
                  flag: puppetFactoryDoorPassed,
                  value: '1',
                  global: true,
                },
              ],
            },
            {
              condition: '1',
              children: [{ kind: 'location', location: puppetFoundry.name }],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryPowerPuzzlePassed} == 0`,
              children: [
                ...puppetFactoryPowerPuzzleSteps,
                {
                  kind: 'flag',
                  flag: puppetFactoryPowerPuzzlePassed,
                  value: '1',
                  global: true,
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryOverseerPassed} == 0`,
              children: [
                ...puppetFactoryOverseerSteps,
                {
                  kind: 'flag',
                  flag: puppetFactoryOverseerPassed,
                  value: '1',
                  global: true,
                },
              ],
            },
          ],
        },
        // Upgrade Quest Logic
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryUpgradeDiscovered} == 0`,
              children: [
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'realm >= pillarCreation',
                      children: puppetFactoryUpgradeDiscoverySteps,
                    },
                  ],
                },
              ],
            },
          ],
        },
        // Regular puppet creation logic
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryExpansionDiscovered} == 0 && ${puppetFactoryUpgradeCompleted} == 1 && realm >= lifeFlourishing`,
              children: puppetFactoryExpansionDiscoverySteps,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryPuppetReady} == 0 && ${puppetFactoryExpansionCompleted} == 1`,
              children: createPuppetExpandedSteps,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryPuppetReady} == 0 && ${puppetFactoryUpgradeCompleted} == 1 && ${puppetFactoryExpansionCompleted} != 1`,
              children: createPuppetUpgradedSteps,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryPuppetReady} == 0 && ${puppetFactoryUpgradeCompleted} != 1`,
              children: createPuppetSteps,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${puppetFactoryPuppetReady} == 1`,
              children: choosePuppetSteps,
            },
          ],
        },
      ],
    
      position: { x: 0.5877072769631355, y: 0.47993820249876856 },
},
  ],
};

export const puppetFactoryUnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'The glint of sunlight on metal catches your eye, drawing your attention to a vast complex of oxidized structures rising from the rolling dunes. As you approach, you notice intricate patterns etched into the corroded surfaces, depicting scenes of mechanical marvels and humanoid figures locked in eternal, motionless dances. A faint, rhythmic creaking echoes through the air, as if some ancient mechanism deep within the ruins still struggles against the inevitability of time and decay.',
  },
  {
    kind: 'unlockLocation',
    location: clockworkForgeRuinsName,
  },
];
