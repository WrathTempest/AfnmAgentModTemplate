import Prando from 'prando';
import type { AmbienceName } from '../../../types/audio';
import { GameLocation } from '../../../types/location';
import type { BattleArenaTerrain } from '../../../types/battle';
import { tr } from '../../../util/translation';

import icon from '../../../assets/locations/icon/wasteland.png';
import bg from '../../../assets/locations/bg/wasteland.png';
import { researchCamp, researchCampUnlockEvent } from './researchCamp';
import { shugouChasm, shugouChasmUnlockEvent } from './shugouChasm';
import { demonicCultivatorBase, demonicCultivatorBaseUnlockEvent } from './demonicCultivatorBase';
import { blossomRuin1, blossomRuin1UnlockEvent } from './blossomRuin1';
import { blossomRuin2, blossomRuin2UnlockEvent } from './blossomRuin2';
import { wastelandWorkshop, wastelandWorkshopUnlockEvent } from './wastelandWorkshop';
import {
  puppetFactory,
  puppetFactoryOverseerPassed,
  puppetFactoryUnlockEvent,
} from './puppetFactory';
import { altarRuin1, altarRuin1UnlockEvent } from './altarRuin1';
import { altarRuin2, altarRuin2UnlockEvent } from './altarRuin2';
import { altarRuin3, altarRuin3UnlockEvent } from './altarRuin3';
import { altarRuin4, altarRuin4UnlockEvent } from './altarRuin4';
import { EventStep } from '../../../types/event';
import { lastSparringPartner } from './lastSparringPartner';
import { xiezi } from '../../monsters/coreFormation/xiezi';
import { shamen } from '../../monsters/coreFormation/shamen';
import { dunlong } from '../../monsters/coreFormation/dunLong';
import { shashe } from '../../monsters/coreFormation/shashe';
import { lingfeng } from '../../monsters/coreFormation/lingfeng';
import { zhiyan } from '../../monsters/coreFormation/zhiyan';
import { arsenalDynamo } from '../../monsters/coreFormation/arsenalDynamo';
import { EnemyEntity } from '../../../types/entity';
import { bloomingApocalypse } from '../../monsters/coreFormation/bloomingApocalypse';
import { crimsontideSovereign } from '../../monsters/coreFormation/crimsontideSovereign';
import { eclipseLord } from '../../monsters/coreFormation/eclipseLord';
import { goldfistDestroyer } from '../../monsters/coreFormation/goldfistDestroyer';
import { stormheartTempest } from '../../monsters/coreFormation/stormheartTempest';
import { northernWastesName, southernWasteEntranceName } from '../locationNames';
import {
  shamenThreat,
  xieziInfestation,
} from '../../quests/coreFormationLocations/wastelandMissions';
import { demonicDiscipleCharacter } from '../../characters/demonic/demonicCultivatorIV';
import { demonicDisciple } from '../../monsters/coreFormation/demonicDisciple';
import { azuriteColossus } from '../../monsters/coreFormation/azuriteColossus';
import { westernLuYuShanPass } from '../pillarCreation/luYuShanLocations/westernLuYuShanPass';
import { easternLuYuShanPass } from '../pillarCreation/luYuShanLocations/easternLuYuShanPass';
import { heavenfallWreckage } from '../heavenfall/heavenfallWreckage';
import { firmasphereRuinsFallen } from '../../events/firmasphereRuinsFall';

console.log('Begin build Northern Wastes', Date.now());

const minx = -1700;
const maxx = 1500;
const miny = -3400;
const maxy = -4800;

const gridWidth = 6;
const gridHeight = 6;

const tileWidth = (maxx - minx) / gridWidth;
const tileHeight = (maxy - miny) / gridHeight;

const rng = new Prando('Northern Wastes');

const getDistance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));

const produceWastelandNode = (
  key: string,
  battleArena: BattleArenaTerrain,
  ambience: AmbienceName,
  addMission?: boolean,
): GameLocation => {
  return {
    name: key,
    battleArena,
    displayName: northernWastesName,
    description:
      'A great expanse of barren sand, raging qi, and vicious beasts. Little civilisation remains in this desolate place, and those who travel into its depths often vanish without a trace. The only value to be found here are the ruins of the past, but such secrets seldom draw any but the most eager of adventurers.',
    image: bg,
    icon: icon,
    realm: 'coreFormation',
    realmProgress: 'Middle',
    screenEffect: 'sun',
    music: 'Wastes',
    ambience,
    size: 'tiny',
    position: { x: 0, y: 0 },
    explorationCountOverride: 1,
    unlocks: [],
    enemies: [],
    missions: addMission
      ? [
          {
            realm: 'coreFormation',
            rarity: 'mundane',
            quest: xieziInfestation.name,
            condition: '1',
          },
          {
            realm: 'coreFormation',
            rarity: 'mundane',
            quest: shamenThreat.name,
            condition: '1',
          },
        ]
      : undefined,
  };
};

export const southernWasteEntrance = produceWastelandNode(
  southernWasteEntranceName,
  'wasteDunes',
  'SaltFlatWind',
  true,
);
export const wastelandNodes: GameLocation[] = [];

const availablePositions: Map<string, { x: number; y: number }> = new Map();
for (let x = 0; x < gridWidth; x++) {
  for (let y = 0; y < gridHeight; y++) {
    if ((x === 0 || x === gridWidth - 1) && (y === 0 || y === gridHeight - 1)) {
      continue;
    }

    availablePositions.set(x + ',' + y, { x, y });
  }
}

const positionNode = (node: GameLocation, x: number, y: number) => {
  const rng = new Prando(node.name);
  // Imported locations can survive a hot reload of this generator. Recover the
  // authored offset before replacing their previously generated position.
  const offset = {
    x: node.position.x - (node.autoPosition?.x ?? 0),
    y: node.position.y - (node.autoPosition?.y ?? 0),
  };
  const autoPosition = {
    x: x * tileWidth + rng.next(0, tileWidth * 0.8) + minx,
    y: y * tileHeight + rng.next(0, tileHeight * 0.8) + miny,
  };
  node.autoPosition = autoPosition;
  node.position = {
    x: autoPosition.x + offset.x,
    y: autoPosition.y + offset.y,
  };
  availablePositions.delete(x + ',' + y);
  node.unlocks = [];
};

positionNode(southernWasteEntrance, 2, 0);
positionNode(shugouChasm, 6, 2);
positionNode(puppetFactory, 4, 3);
positionNode(demonicCultivatorBase, 5, 1);
positionNode(wastelandWorkshop, 1, 3);
positionNode(blossomRuin2, 5, 5);
positionNode(blossomRuin1, 1, 6);
positionNode(researchCamp, 2, 3);
positionNode(altarRuin1, 0, 1);
positionNode(altarRuin2, -1, 4);
positionNode(altarRuin3, 2, 5);
positionNode(altarRuin4, 3, 0);

const wastelandTerrainSequence: [BattleArenaTerrain, AmbienceName][] = [
  ['crackedPlain', 'DryScrub'],
  ['redSand', 'DesertCrickets'],
  ['wasteDunes', 'SaltFlatWind'],
  ['desertShale', 'Wind'],
  ['buriedRoad', 'DryBranches'],
  ['ochreGravel', 'DryScrub'],
  ['blackSand', 'DesertCrickets'],
  ['windwornLimestone', 'SingingWind'],
  ['desertRuins', 'WindsweptRuins'],
];

while (availablePositions.size > 0) {
  const arenaIndex = Math.floor((wastelandNodes.length + 1) / 3);
  const [battleArena, ambience] = wastelandTerrainSequence[arenaIndex] ?? [
    'desertRuins',
    'WindsweptRuins',
  ];
  const wastelandNode = produceWastelandNode(
    `wastelandNode${wastelandNodes.length}`,
    battleArena,
    ambience,
  );
  wastelandNodes.push(wastelandNode);
  const position = rng.nextArrayItem([...availablePositions.values()]);
  positionNode(wastelandNode, position.x, position.y);
}

const setWastelandEncounters = (node: GameLocation) => {
  const dist = Math.min(
    getDistance(node.position, southernWasteEntrance.position),
    getDistance(node.position, researchCamp.position),
  );

  const tiles = Math.ceil(dist / tileWidth);

  if (tiles >= 3) {
    node.realmProgress = 'Late';
    node.enemies = [
      {
        rarity: 'mundane',
        condition: '1',
        enemy: lingfeng,
        intro: [
          {
            kind: 'text',
            text: 'A sharp whistle of wind cuts through the desert air, carrying with it the flutter of sand as a creature approaches at blinding speed. Suddenly, the Lingfeng, a scorpion-like predator with gleaming eyes and razor-sharp claws, appears before you. With a clicking hiss and a howl of wind, it begins its dance of battle, weaving through the sands in a deadly blur.',
          },
        ],
      },
      {
        rarity: 'mundane',
        condition: '1',
        enemy: zhiyan,
        intro: [
          {
            kind: 'text',
            text: "The heat of the desert wavers in front of you, distorting the horizon into shimmering waves. At first you think it's just a mirage, until the outline solidifies into something far more dangerous. A massive, sleek figure emerges from the haze, its body shimmering and shifting like the very air around it. The Zhiyan's glowing eyes pierce through the mirage, locking onto you with an unsettling intelligence. As it moves closer, its form seems to blur and fade, becoming one with the desert, and you realize the danger is not in what you see, but what you cannot.",
          },
        ],
      },
    ];
  } else if (tiles >= 2) {
    node.realmProgress = 'Middle';
    node.enemies = [
      {
        rarity: 'mundane',
        condition: '1',
        enemy: dunlong,
        intro: [
          {
            kind: 'text',
            text: 'A sudden tremor ripples through the sand at your feet, sending small grains swirling in all directions. Without warning, the ground erupts as the massive form of the Dun Long, a burrowing serpent, breaks through the surface. Its scales gleam in the sunlight, and it moves with a swift, serpentine grace as it circles you. With a low, rumbling growl, it prepares to strike from beneath the sands, eager to drag you into its subterranean lair.',
          },
        ],
      },
      {
        rarity: 'mundane',
        condition: '1',
        enemy: shashe,
        intro: [
          {
            kind: 'text',
            text: 'A hissing sound breaks the stillness of the desert as a massive serpent slithers out from a patch of shifting sand. Its scaled body glides across the ground with unnerving silence, except for the rhythmic sound of its tail tapping against the sand. As it draws closer, the Shashe rears its head, revealing fangs that gleam with venom and eyes filled with predatory intent. The desert wind stirs as the beast coils in preparation to strike.',
          },
        ],
      },
    ];
  } else {
    node.realmProgress = 'Early';
    node.enemies = [
      {
        rarity: 'mundane',
        condition: '1',
        enemy: xiezi,
        intro: [
          {
            kind: 'text',
            text: 'The dry, cracked earth suddenly splits open with a sharp crack as a massive scorpion, a Xiezi, bursts forth. Its vicious claws snap menacingly, and its long, venomous tail curls back, ready to strike. The air grows thick with tension as the creature locks its beady eyes on you. Each step it takes kicks up small clouds of dust as it prepares to close in for the kill.',
          },
        ],
      },
      {
        rarity: 'mundane',
        condition: '1',
        enemy: shamen,
        intro: [
          {
            kind: 'text',
            text: 'A low rumble shakes the ground beneath your feet as sand swirls violently in front of you. Emerging from the storm, a towering creature with a body covered in hardened scales lumbers forward. Its sand-encrusted claws glint in the desert sun, and the air around it crackles with raw, hostile energy.',
          },
        ],
      },
    ];
  }

  node.events = [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'wastelandContainmentEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You crest a ridge of dunes and find a broken containment array half-buried in the sand, the kind the sect engineers laid down back in the days of the Azurite. The carving has cracked through in two places and corrupted qi bleeds out of each gap into the wind. The sand around the array sits brittle and grey for ten paces in every direction.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Walk on past the array.',
              children: [
                {
                  kind: 'text',
                  text: 'You skirt the grey ring and continue on across the dunes. The bleed thins as the array falls behind you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Re-seal the containment.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch at the edge of the carving and brush sand out of the broken channels.',
                },
                // Vague concept: two corrupted bleeds (sources at the
                // bottom corners) feed inward into a pre-placed
                // mergeOpposite at the centre. The merged output climbs
                // to a single high-threshold containment absorber.
                // Multiply-only pool. Numbers are placeholders for
                // the user to tune for core-formation difficulty.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'wastelandContainment',
                  displayName: 'War-Era Containment',
                  layout: `    
  .    o1 o1 o1 .
  o1:< .  .  .  o1:>
  o1:< .  .  .  o1:>
  o1:< .  .  .  o1:>
  .    .  s3 .  .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'addOne', count: 3 },
                      { nodeId: 'splitThree', count: 5 },
                      { nodeId: 'turnLeft', count: 3 },
                      { nodeId: 'turnRight', count: 3 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'o1', minActivated: 9 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the carving lock under your palm and the seal seat home. Through the stone, the thing inside the array pushes back at your hand, heavy and patient, a weight that would take everything you have to put down if it ever came up out of the sand. You hold your palm on the carving and let it lean against you, feeling out the tempo of its push against the seal until your hand braces ahead of each pulse on its own.',
                    },
                    {
                      kind: 'changeSocialStat',
                      stat: 'battlesense',
                      amount: '5',
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel the carving flicker out under your hands and the corrupted bleed rises again from both cracks. You step back and let the sand take the array behind you as you walk on.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  if (node.realmProgress !== 'Early') {
    node.events.push({
      condition: '1',
      rarity: 'incandescent',
      event: [
        {
          kind: 'text',
          text: 'You are walking over the dunes when a wash of rancid qi rankles your senses. You look up to see a figure standing on the ridge ahead of you, their hooded eyes staring directly at you.',
        },
        {
          kind: 'speech',
          character: demonicDiscipleCharacter.name,
          pose: 'smug',
          text: `"Ha, another fool coming to feed their core to those on the true way. Come, little cultivator, and become the furnace that fuels my ascension!"`,
        },
        {
          kind: 'combat',
          enemies: [demonicDisciple],
          victory: [
            {
              kind: 'speech',
              character: demonicDiscipleCharacter.name,
              pose: 'afraid',
              text: `"But... how? I was so close... Progenitor... willed it..." The demonic disciple's eyes glaze over as they fall to the ground, the unleashed corrupt qi rampaging through their body and tearing them to bloody shreds."`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The demonic disciple sneers as you flee, their laughter echoing in the empty wastes. A laughter that soon turns to roars of anger, then frustration, as your relentless will to live carries you away from their clutches.',
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    });
  }
};

[...wastelandNodes, southernWasteEntrance].forEach(setWastelandEncounters);

const lateNodes = wastelandNodes.filter((e) => e.realmProgress === 'Late');
for (const node of lateNodes) node.events?.push(lastSparringPartner);

const worldBosses: { boss: EnemyEntity; intro: string }[] = [
  {
    boss: arsenalDynamo,
    intro:
      'A rumbling screech echoes through the barren wastes. A twisting, walking remnant of the ancient horrors Te Jinshu unleashed upon the world strides over the dunes, mechanical eyes flickering about seeking anything around it to destroy.',
  },
  {
    boss: bloomingApocalypse,
    intro:
      "The ground trembles beneath your feet as the very earth seems to rise up in protest. A massive, twisted form of plant and stone emerges from the sands, its roots digging deep into the earth as it moves. The Blooming Apocalypse, a living nightmare of nature's fury, turns its gaze upon you, and the air grows thick with the scent of decay and corruption.",
  },
  {
    boss: crimsontideSovereign,
    intro:
      'Suddenly, a rock pillar to your side explodes as something huge flings itself through the very terrain, a massive titan of blood and fury. The Crimsontide Sovereign, a living manifestation of corruption, formed from the primal energies of blood that still soak these lands, roars its challenge to the world.',
  },
  {
    boss: eclipseLord,
    intro:
      'The sky above the Northern Wastes suddenly darkens, and you find yourself bathed in an impossible twilight. A being of pure light and shadow descends from the heavens, its form shifting between radiant sun and mysterious moon. An Eclipse Lord has arrived, a calamity that must be destroyed.',
  },
  {
    boss: goldfistDestroyer,
    intro:
      'The ground beneath your feet suddenly liquefies into molten gold. Before you can react, a massive fist erupts from the metallic pool, hurtling towards you with terrifying speed. You barely dodge the strike, feeling the searing heat as it grazes past. As you regain your footing, you watch in awe as the rest of the behemoth emerges, a colossal figure of living gold, its body rippling with destructive power. The Goldfist Destroyer towers before you, its gleaming form pulsing with an inner fire, ready to unleash a barrage of devastating punches. You steel yourself for the fight of your life, knowing that this monstrous embodiment of martial might will test the very limits of your cultivation.',
  },
  {
    boss: stormheartTempest,
    intro:
      'Dark clouds gather overhead with unnatural speed, transforming the arid wasteland into a maelstrom of wind and lightning. At the eye of this impossible storm, a being of pure elemental fury takes form. The Stormheart Tempest. With a crack it is suddenly on the ground before you. Then another, and it is atop you.',
  },
];

lateNodes.forEach((n) => {
  n.mapEvents = [];
});

worldBosses.forEach((boss, i) => {
  lateNodes[i % lateNodes.length].mapEvents?.push({
    name: boss.boss.name,
    realm: 'coreFormation',
    condition: '1',
    image: boss.boss.image,
    persist: 4,
    cooldown: { min: 6, max: 16 },
    event: [
      {
        kind: 'text',
        text: boss.intro,
      },
      {
        kind: 'combat',
        enemies: [boss.boss],
        victory: [
          {
            kind: 'text',
            text: tr('The {boss_boss_name} falls before you.', { boss_boss_name: boss.boss.name }),
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: tr('The {boss_boss_name} proves too much for you, and you are forced to flee.', {
              boss_boss_name: boss.boss.name,
            }),
          },
        ],
      },
    ],
  });
});

puppetFactory.mapEvents = [
  {
    name: azuriteColossus.name,
    realm: 'coreFormation',
    condition: `${puppetFactoryOverseerPassed} == 1`,
    image: azuriteColossus.image,
    persist: 4,
    cooldown: { min: 6, max: 16 },
    event: [
      {
        kind: 'text',
        text: 'A feel a shocking rumbling as sand and rocks collapse inwards, revealing a colossal form forcing its way upwards. You hear an ever increasing mechanical feedback and see that flying around the figure are damaged constructs. The figure fully exposed, you realize it too is a construct, but on a mind boggling scale. At that same moment it recognizes your presence, its eyes flashing red, and its swarm of constructs shooting towards you.',
      },
      {
        kind: 'combat',
        enemies: [azuriteColossus],
        victory: [
          {
            kind: 'text',
            text: `The ${azuriteColossus.name} crumbles before you.`,
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: `The ${azuriteColossus.name} proves too much for you, and you are forced to flee.`,
          },
        ],
      },
    ],
  },
];

const allNodes = [
  ...wastelandNodes,
  researchCamp,
  shugouChasm,
  demonicCultivatorBase,
  blossomRuin1,
  blossomRuin2,
  wastelandWorkshop,
  puppetFactory,
  altarRuin1,
  altarRuin2,
  altarRuin3,
  altarRuin4,
  southernWasteEntrance,
];
const nodeIndexLookup = new Map<string, number>(allNodes.map((e, i) => [e.name, i]));
const unlockEvents = new Map<string, EventStep[]>();

unlockEvents.set(altarRuin1.name, altarRuin1UnlockEvent);
unlockEvents.set(altarRuin2.name, altarRuin2UnlockEvent);
unlockEvents.set(altarRuin3.name, altarRuin3UnlockEvent);
unlockEvents.set(altarRuin4.name, altarRuin4UnlockEvent);
unlockEvents.set(blossomRuin1.name, blossomRuin1UnlockEvent);
unlockEvents.set(blossomRuin2.name, blossomRuin2UnlockEvent);
unlockEvents.set(shugouChasm.name, shugouChasmUnlockEvent);
unlockEvents.set(demonicCultivatorBase.name, demonicCultivatorBaseUnlockEvent);
unlockEvents.set(wastelandWorkshop.name, wastelandWorkshopUnlockEvent);
unlockEvents.set(puppetFactory.name, puppetFactoryUnlockEvent);
unlockEvents.set(researchCamp.name, researchCampUnlockEvent);

const createLink = (node: GameLocation, neighbourNode: GameLocation, distance: number) => {
  const event = unlockEvents.get(neighbourNode.name);
  if (event) {
    node.unlocks.push({
      exploration: node.unlocks.length + 1,
      location: neighbourNode,
      distance: distance,
      event: event,
    });
  } else if (node.buildings && node.buildings?.length > 0) {
    node.unlocks.push({
      location: neighbourNode,
      distance: distance,
      condition: '1',
    });
  } else {
    node.unlocks.push({
      exploration: node.unlocks.length + 1,
      location: neighbourNode,
      distance: distance,
      event: [
        {
          kind: 'text',
          text: 'The wasteland continues...',
        },
        {
          kind: 'unlockLocation',
          location: 'Wasteland',
        },
      ],
    });
  }
};

const naiveNearestNeighbour = (
  node: GameLocation,
  nodes: GameLocation[],
  n: number,
): GameLocation[] => {
  const nodesWithDistances = nodes
    .filter((e) => e !== node)
    .map((e) => ({
      distance: getDistance(node.position, e.position),
      node: e,
    }));
  nodesWithDistances.sort((a, b) => a.distance - b.distance);

  return nodesWithDistances.slice(0, n).map((e) => e.node);
};

const connectNodes = (node: GameLocation, neighbourNode: GameLocation) => {
  const actualDist = getDistance(node.position, neighbourNode.position);
  const tiles = Math.ceil(actualDist / tileWidth);

  const distance = tiles * 5 + rng.nextInt(3, 7);

  if (!node.unlocks.find((e) => e.location === neighbourNode)) {
    createLink(node, neighbourNode, distance);
  }

  if (!neighbourNode.unlocks.find((e) => e.location === node)) {
    createLink(neighbourNode, node, distance);
  }
};

// for each node, connect to n closest neighbours
for (const node of allNodes) {
  const neighbours = naiveNearestNeighbour(node, allNodes, rng.nextInt(2, 4));

  for (const neighbour of neighbours) {
    connectNodes(node, neighbour);
  }
}

// strip out longest connections with small angles
for (const node of allNodes) {
  for (let i = 0; i < node.unlocks.length; i++) {
    const desti = node.unlocks[i].location;
    const v1 = [node.position.x - desti.position.x, node.position.y - desti.position.y];

    for (let j = i + 1; j < node.unlocks.length; j++) {
      const destj = node.unlocks[j].location;
      const v2 = [node.position.x - destj.position.x, node.position.y - destj.position.y];

      const angle = Math.acos(
        (v1[0] * v2[0] + v1[1] * v2[1]) /
          (Math.sqrt(v1[0] * v1[0] + v1[1] * v1[1]) * Math.sqrt(v2[0] * v2[0] + v2[1] * v2[1])),
      );

      if (angle < Math.PI / 6) {
        node.unlocks.splice(j, 1);
        destj.unlocks = destj.unlocks.filter((e) => e.location !== node);
        j--;
      }
    }
  }
}

const discoverConnectedNodes = (index: number, connected: boolean[]) => {
  if (connected[index]) {
    return;
  }
  connected[index] = true;

  for (const unlock of allNodes[index].unlocks) {
    discoverConnectedNodes(nodeIndexLookup.get(unlock.location.name)!, connected);
  }
};

// for each sub-graph, connect to the main graph
while (true) {
  const connected = allNodes.map(() => false);
  discoverConnectedNodes(allNodes.length - 1, connected);

  if (connected.every((e) => e)) {
    break;
  }

  const connectedNodes = allNodes.filter((_, i) => connected[i]);
  const disconnectedNodes = allNodes.filter((_, i) => !connected[i]);

  // connect the closest node of the disconnected to the closest node of the connected
  let shortestDistance = Infinity;
  let connectedNode: GameLocation | undefined = undefined;
  let disconnectedNode: GameLocation | undefined = undefined;

  for (let i = 0; i < disconnectedNodes.length; i++) {
    const node = disconnectedNodes[i];
    const neighbour = naiveNearestNeighbour(node, connectedNodes, 1)[0];

    const distance = getDistance(neighbour.position, node.position);

    if (distance < shortestDistance) {
      shortestDistance = distance;
      connectedNode = neighbour;
      disconnectedNode = node;
    }
  }

  connectNodes(disconnectedNode!, connectedNode!);
}

console.log('Finished build Northern Wastes', Date.now());

const topRightWastelandNode = wastelandNodes.reduce((topRight, node) => {
  if (node.position.y < topRight.position.y) {
    return node;
  } else if (node.position.y === topRight.position.y && node.position.x < topRight.position.x) {
    return node;
  }
  return topRight;
}, wastelandNodes[0]);

topRightWastelandNode.unlocks.push({
  location: easternLuYuShanPass,
  exploration: topRightWastelandNode.unlocks.length + 1,
  distance: 40,
  event: [
    {
      kind: 'text',
      text: "As your journey wears on, you feel as if the mountainous region you've seen in the distance is finally starting to get closer.",
    },
    {
      kind: 'unlockLocation',
      location: easternLuYuShanPass.name,
    },
  ],
});

const topLeftWastelandNode = wastelandNodes[11];

topLeftWastelandNode.unlocks.push({
  location: westernLuYuShanPass,
  exploration: topLeftWastelandNode.unlocks.length + 1,
  distance: 40,
  event: [
    {
      kind: 'text',
      text: "As your journey wears on, you feel as if the mountainous region you've seen in the distance is finally starting to get closer.",
    },
    {
      kind: 'unlockLocation',
      location: westernLuYuShanPass.name,
    },
  ],
});

altarRuin2.unlocks.push({
  location: heavenfallWreckage,
  condition: firmasphereRuinsFallen,
  distance: 8,
});

heavenfallWreckage.unlocks.push({
  location: altarRuin2,
  condition: '1',
  distance: 8,
});
