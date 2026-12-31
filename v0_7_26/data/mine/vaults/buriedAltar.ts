import type { MineVault } from '../../../types/mineConfig';
import background from '../../../assets/screens/mine/vaults/buriedAltar.png';
import chamberIcon from '../../../assets/screens/mine/vaults/hangingQuarryChamber.png';
import {
  buriedDrake,
  altarSpectre,
  altarCleaver,
  altarBloomspawn,
} from '../../monsters/yuMai/vaultGuardians';
import { bloomstoneColossus } from '../../monsters/yuMai/bloomstoneColossus';
import { buriedAltarName } from '../../locations/locationNames';
import { bloomAltarUnlocked } from '../../../util/bloomAltar';

export const buriedAltar: MineVault = {
  id: 'buriedAltar',
  name: 'The Buried Altar',
  background,
  entryNode: 'entrance',
  entryPaths: {
    left: [{ x: 0.4, y: 1 }],
    top: [{ x: 1.4, y: 0.2 }],
    right: [
      { x: 1.4, y: 0.1 },
      { x: 7.8, y: 0.1 },
    ],
    bottom: [
      { x: 0.2, y: 1.4 },
      { x: 0.2, y: 7.8 },
    ],
  },
  spawn: { strata: [{ realm: 'lifeFlourishing', progress: 'Late' }], chance: 0.12, maxSpawns: 1 },
  nodes: [
    {
      id: 'entrance',
      x: 2.2,
      y: 1.0,
      chamber: {
        kind: 'event',
        name: 'The Buried Vestibule',
        description: 'Jade has grown through the doors of an underground treatment chamber.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You squeeze past a door wedged open by jade growth. Beyond it, stairs descend around a succession of stone chambers to an altar. Equipment rests in shallow recesses along the entrance wall, each piece held above a narrow channel by iron clamps.',
          },
          {
            kind: 'text',
            text: 'A broken clamp exposes a blade beneath it. Green crystal has spread through the metal without blunting its edge. Beside it, a treatment record compares the strength of the blade before and after the flow was applied. You follow a thread of green light along the supply channel towards the altar below.',
          },
          {
            kind: 'text',
            text: 'Claws scrape behind the nearest rack. Three thick-bodied reptiles push between the stands, folding their crystal frills beneath the low lintel. The first opens its jaws across the stair while the other two clamber over the fallen equipment towards you.',
          },
          {
            kind: 'combat',
            enemies: [buriedDrake],
            numEnemies: 3,
            victory: [
              {
                kind: 'text',
                text: 'The last reptile falls against the doorframe, breaking its frill against the stone. You step over the sprawled bodies and descend beside the supply channel.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat through the wedged door. Snouts strike the gap behind you, showering your back with chips of jade.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'sluice',
      x: 6.9,
      y: 1.3,
      chamber: {
        kind: 'event',
        name: 'The Dividing Sluice',
        description: 'Jade-clawed creatures crowd the narrow crossing between two feed channels.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Two covered channels divide around a narrow crossing. As you step onto it, a hooked jade claw rises from the gap beneath the slabs. Three broad crustaceans haul themselves over the edges, their segmented shells scraping against the stone. You brace on the crossing as the nearest brings both claws down.',
          },
          {
            kind: 'combat',
            enemies: [altarCleaver],
            numEnemies: 3,
            victory: [
              {
                kind: 'text',
                text: 'The broken claws drop into the gap beneath the crossing. You work your foot free of a split slab and continue down the stair on the far side.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You jump back onto the upper stair as the creatures wrench another slab from the crossing.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'spectre',
      x: 6.0,
      y: 2.9,
      chamber: {
        kind: 'event',
        name: 'The Dust Gallery',
        description: 'Drifting shapes fill a gallery lined with empty equipment racks.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Fine green dust gathers around your ankles as you enter the gallery. Four bright cores move between the empty racks, each wrapped in a translucent body that trails loose petals. The nearest stretches across your path while the others drift over the racks, spilling dust onto your shoulders.',
          },
          {
            kind: 'combat',
            enemies: [altarSpectre],
            numEnemies: 4,
            victory: [
              {
                kind: 'text',
                text: 'The last bright core breaks apart above the racks. You cover your mouth while the spores settle and follow the gallery to a stone doorway.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'Green dust cakes your sleeves. You pull back to the crossing, coughing into your collar as the shapes crowd the gallery entrance.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'gate',
      x: 2.4,
      y: 3.2,
      chamber: {
        kind: 'event',
        name: 'The Brood Door',
        description: 'Split spore-sacs and shed shells cover the threshold of a stone door.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The stone door stands open above a heap of split spore-sacs. You place a foot between the shells and hear claws scrape beneath them. Five translucent crawlers force their way out of the heap, their swollen bodies dragging across the threshold. Sacs along their flanks bulge as they turn towards you.',
          },
          {
            kind: 'combat',
            enemies: [altarBloomspawn],
            numEnemies: 5,
            victory: [
              {
                kind: 'text',
                text: 'The last crawler crumples across the threshold. You push its body aside with a loose bar and step through onto the lower landing.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You back into the gallery as sacs burst across the doorway. Droplets strike the stone where you were standing.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'colossus',
      x: 2.4,
      y: 4.7,
      chamber: {
        kind: 'event',
        name: 'The Lower Landing',
        description: 'A pack of crystal-frilled reptiles crowds the landing above the altar.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You step onto the landing above the altar. Four crystal-frilled reptiles lie crowded around a warm channel, their overlapping tails reaching almost to the doorway. The nearest lifts its head as you emerge. Its jaws snap shut beside your arm while the others rise and spread across the landing.',
          },
          {
            kind: 'combat',
            enemies: [buriedDrake],
            numEnemies: 4,
            victory: [
              {
                kind: 'text',
                text: 'The last reptile rolls against the balustrade, its tail hanging over the edge. You pass the bodies and descend towards the green light beneath the altar steps.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You scramble back through the doorway as a reptile lunges across the landing. Its crystal frill catches against the lintel, giving you room to retreat.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'release',
      x: 6.8,
      y: 5.0,
      chamber: {
        kind: 'event',
        name: 'The Altar Guard',
        description: 'Four jade-plated figures surround the treatment bed.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You reach the foot of the altar steps. Four stone figures stand around the treatment bed, their feet sunk into channels bright with green light. Roots spill from their chests and trail across the floor. As you approach, they pull free of the channels and advance down the steps towards you.',
          },
          {
            kind: 'combat',
            enemies: [bloomstoneColossus],
            numEnemies: 4,
            victory: [
              {
                kind: 'text',
                text: 'The fourth figure collapses at the foot of the bed. You pull its trailing roots from the channels and push the broken stone clear of the steps. Green light runs beneath the empty clamps.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat to the landing while the figures descend after you. Their dragging feet scatter stone chips across the steps.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'altar',
      x: 4.2,
      y: 7.0,
      chamber: {
        kind: 'event',
        name: 'The Treatment Bed',
        description: 'A covered reservoir sits beneath a stone bed fitted with iron clamps.',
        icon: chamberIcon,
        rarity: 'transcendent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Two matching blades lie on a workbench beside the altar. One has snapped, leaving its tip lodged in an iron bar. The other rests in a deep cut beside it, its edge intact beneath fine veins of jade. You lift it free. The green stone continues through the guard and into the grip, where it has split the leather wrapping.',
          },
          {
            kind: 'text',
            text: 'You set the blade back beside its broken twin and look at the empty clamps. The treatment would strengthen your own equipment, too. Though, it would likely impart a corruption that would linger forever on the item too. Still, a risk potentially worth taking.',
          },
          { kind: 'flag', flag: bloomAltarUnlocked, value: '1', global: true },
          { kind: 'unlockLocation', location: buriedAltarName },
        ],
      },
    },
  ],
  connections: [
    {
      src: 'entrance',
      dst: 'sluice',
      waypoints: [
        { x: 3.2, y: 1.0 },
        { x: 3.8, y: 1.55 },
        { x: 4.5, y: 1.6 },
        { x: 5.4, y: 1.2 },
      ],
    },
    {
      src: 'sluice',
      dst: 'spectre',
      waypoints: [
        { x: 5.45, y: 1.8 },
        { x: 5.05, y: 2.25 },
        { x: 5.4, y: 2.65 },
      ],
    },
    {
      src: 'spectre',
      dst: 'gate',
      waypoints: [
        { x: 4.6, y: 2.9 },
        { x: 4.2, y: 3.25 },
        { x: 3.4, y: 3.4 },
      ],
    },
    {
      src: 'gate',
      dst: 'colossus',
      waypoints: [
        { x: 2.0, y: 3.65 },
        { x: 2.3, y: 4.1 },
      ],
    },
    {
      src: 'colossus',
      dst: 'release',
      waypoints: [
        { x: 3.5, y: 4.7 },
        { x: 4.05, y: 5.15 },
        { x: 4.8, y: 5.05 },
        { x: 5.8, y: 4.85 },
      ],
    },
    {
      src: 'release',
      dst: 'altar',
      waypoints: [
        { x: 5.7, y: 5.3 },
        { x: 5.3, y: 5.9 },
        { x: 5.0, y: 6.3 },
      ],
    },
  ],
};
