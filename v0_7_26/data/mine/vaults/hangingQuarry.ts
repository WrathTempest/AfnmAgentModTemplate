import { quarrySupportShoe, quarryExtractionCollar } from '../../items/treasure/hangingQuarryTools';
import type { MineVault } from '../../../types/mineConfig';
import background from '../../../assets/screens/mine/vaults/hangingQuarry.png';
import chamberIcon from '../../../assets/screens/mine/vaults/hangingQuarryChamber.png';
import { quarryCleaver } from '../../monsters/yuMai/vaultGuardians';
import { jadewombMatron } from '../../monsters/yuMai/jadewombMatron';
import {
  quarrySupportShoeRecipe,
  quarryExtractionCollarRecipe,
  twinBoughExtractionRecipe,
} from '../../items/recipes/misc/hangingQuarryRecipes';
import { twinBoughShard } from '../../items/pillarShards/pc/channelling/jadeMine/twinBoughShard';

export const hangingQuarry: MineVault = {
  id: 'hangingQuarry',
  name: 'The Hanging Quarry',
  background: background,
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
  spawn: {
    strata: [
      {
        realm: 'pillarCreation',
        progress: 'Late',
      },
    ],
    chance: 0.12,
    maxSpawns: 1,
  },
  nodes: [
    {
      id: 'entrance',
      x: 1.8,
      y: 1.5,
      chamber: {
        kind: 'event',
        name: 'The Upper Nest',
        description: 'A jade-clawed crustacean occupies the stairs above the suspended crystal.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You emerge onto a gallery overlooking a branching jade crystal, suspended over a deep excavation by three stone braces. Light travels up its stem and pours equally into both arms. Narrow stairs wind between workbenches and control plates around the pit.',
          },
          {
            kind: 'text',
            text: 'A diagram cut into the entrance pillar follows the three braces down to an extraction cradle. Three formation plates control the braces and their counterweights. The release marks show a workable order: divert the discharge, renew the cracked supports, then lower the crystal before cutting its base.',
          },
          {
            kind: 'text',
            text: 'A hooked claw closes across the first stair. A broad crustacean pulls itself from beneath the railing, its segmented shell scraping jade dust onto your boots. You brace yourself as its other claw reaches around the pillar.',
          },
          {
            kind: 'combat',
            enemies: [quarryCleaver],
            victory: [
              {
                kind: 'text',
                text: 'The shell splits against the steps. You pull the fallen claw clear of the railing and reach the upper control plate.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You climb back onto the entrance ledge as the claws shear chips from the stair behind you.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'upper',
      x: 4.3,
      y: 1.25,
      chamber: {
        kind: 'event',
        name: 'The Upper Pressure Plate',
        description: 'Six receivers divert the discharge away from a fractured support.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'A bright channel runs from the crystal to the plate beneath your feet. Beyond it, a stone brace bears against a lining split from end to end. The plate has six receivers around a branching groove. Feeding them together would lift the brace long enough to replace that lining.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Upper Pressure Plate',
            layout: `
  a2 . a2 .  a2 . a2
  .  . .  .  .  . .
  .  . .  F  .  . .
  a2 # #  .  #  # a2
  #  . .  .  .  . #
  .  . .  .  .  . .
  .  . .  .  .  . .
  .  . .  .  .  . .
  .  . .  s3 .  . .
  `,
            pool: {
              nodes: [
                { nodeId: 'splitTwo', count: 9 },
                { nodeId: 'turnLeft', count: 9 },
                { nodeId: 'turnRight', count: 9 },
                { nodeId: 'mergeCornerLeft', count: 9 },
                { nodeId: 'addOne', count: 2 },
                { nodeId: 'mergeCornerRight', count: 9 },
              ],
              glyphs: [],
            },
            winCondition: [
              {
                glyph: 'a2',
                minActivated: 6,
              },
            ],
            flagPrefix: 'hangingQuarryUpper',
            success: [
              {
                kind: 'text',
                text: 'Both arms of the crystal brighten together. Light passes into the six receivers, and the upper brace lifts just clear of its cracked bedding. You can reach the support shoe through the gap.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'The receivers fade before the release catches. You withdraw your qi and leave the supports locked.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'shoe',
      x: 7.1,
      y: 1.9,
      chamber: {
        kind: 'event',
        name: 'The Bedding Bench',
        description: 'A fitted saddle must spread the crystal’s weight across its upper brace.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You reach through the raised brace and remove the split lining. Its sharp edges have started cutting into the crystal. Beside the workbench, iron saddles stand above a tray of marbled bone blanks. You select a blank and compare it with the curve marked on the checking plate.',
          },
          {
            kind: 'text',
            text: 'A smooth lining will spread the load across the saddle. You heat the blank with your crafting flame, then shape its inner face to fit the crystal without leaving a ridge beneath it.',
          },
          {
            kind: 'crafting',
            recipe: quarrySupportShoeRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 0,
            useCurrentBackground: true,
            forceSublimeCrafting: true,
            basic: [
              {
                kind: 'text',
                text: 'The checking groove exposes a fracture in the piece. You set it in the scrap tray. The safety catches still hold the crystal, and unused stock remains beside the bench.',
              },
              {
                kind: 'exit',
              },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'The checking groove exposes a fracture in the piece. You set it in the scrap tray. The safety catches still hold the crystal, and unused stock remains beside the bench.',
              },
              {
                kind: 'exit',
              },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The checking groove exposes a fracture in the piece. You set it in the scrap tray. The safety catches still hold the crystal, and unused stock remains beside the bench.',
              },
              {
                kind: 'exit',
              },
            ],
            customThreshold: {
              name: quarrySupportShoe.name,
              requiresSublime: true,
              threshold: 2,
              steps: [
                {
                  kind: 'text',
                  text: 'The checking plate sits flush against the lining. You seat it in the iron saddle, slide the finished shoe beneath the brace and lower the load onto it. The crystal holds steady as you descend.',
                },
              ],
            },
            sublime: [
              {
                kind: 'text',
                text: 'The checking groove exposes a fracture in the piece. You set it in the scrap tray. The safety catches still hold the crystal, and unused stock remains beside the bench.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'nest',
      x: 7.15,
      y: 3.85,
      chamber: {
        kind: 'event',
        name: 'The Lower Nest',
        description: 'Swollen spore sacs cover the stair leading to the counterweights.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Green resin coats the lower landing. A swollen creature fills the recess beside the counterweight chain, with layered jade petals spread over its back. Its hanging sacs brush the stones as it turns towards you, releasing a cloud across the steps.',
          },
          {
            kind: 'combat',
            enemies: [jadewombMatron],
            victory: [
              {
                kind: 'text',
                text: 'The sacs collapse against the stones. You clear the chain from beneath the broken petals and follow it to the counterweight plate.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat up the steps, keeping your sleeve over your mouth as pollen settles across the landing.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'counterweight',
      x: 7.05,
      y: 5.65,
      chamber: {
        kind: 'event',
        name: 'The Counterweight Plate',
        description: 'Two separate feeds must carry the lower brace together.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Two channels enter the counterweight plate from opposite galleries. Each feeds one side of the lifting mechanism, leaving the brace tilted when you test either alone. You gather the loose inscribed pieces from the ledge and work out how to bring both feeds through it.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Counterweight Confluence',
            layout: `
  .    . . . .  . . . .
  .    . . . .  . . . .
  .    . . . .  . . . .
  .    . . . .  . . . .
  s4:> . . . e8 . . . s4:<
  .    . . . .  . . . .
  `,
            pool: {
              nodes: [
                { nodeId: 'enhanceExcessRight', count: 2 },
                { nodeId: 'enhanceExcessLeft', count: 2 },
                { nodeId: 'mergeCornerLeft', count: 9 },
                { nodeId: 'mergeCornerRight', count: 9 },
                { nodeId: 'forkLeft', count: 9 },
                { nodeId: 'forkRight', count: 9 },
                { nodeId: 'turnRight', count: 9 },
                { nodeId: 'turnLeft', count: 9 },
              ],
              glyphs: [],
            },
            winCondition: [
              {
                glyph: 'e8',
                minActivated: 1,
              },
            ],
            flagPrefix: 'hangingQuarryCounterweight',
            success: [
              {
                kind: 'text',
                text: 'The two feeds meet beneath the counterweight dial. Four smaller receivers light around its rim, and the hanging stones settle onto their stops. The lower crystal brace rises enough for you to fit a collar.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'The receivers fade before the release catches. You withdraw your qi and leave the supports locked.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'collar',
      x: 4.25,
      y: 7.0,
      chamber: {
        kind: 'event',
        name: 'The Collar Bench',
        description: 'A lifting collar must hold the shard beneath its two branches.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The lowered counterweights expose a narrow working gap beneath the crystal’s arms. You measure it against the collar drawing on the bench. Two iron bands and a box of marbled bone liners remain beside the mould. The lifting eyes must finish level, or the cradle will drag against the shard as you lower it.',
          },
          {
            kind: 'text',
            text: 'You fit fresh liners inside the bands and heat them with your crafting flame. The mould holds the eyes at equal height while you shape the socket around the measurements you took.',
          },
          {
            kind: 'crafting',
            recipe: quarryExtractionCollarRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 0,
            useCurrentBackground: true,
            forceSublimeCrafting: true,
            basic: [
              {
                kind: 'text',
                text: 'The checking pins will not seat level in both lifting eyes. You remove the uneven lining and set it in the scrap tray. The braces still hold the crystal, and fresh bone blanks remain beside the mould.',
              },
              {
                kind: 'exit',
              },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'The checking pins will not seat level in both lifting eyes. You remove the uneven lining and set it in the scrap tray. The braces still hold the crystal, and fresh bone blanks remain beside the mould.',
              },
              {
                kind: 'exit',
              },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The checking pins will not seat level in both lifting eyes. You remove the uneven lining and set it in the scrap tray. The braces still hold the crystal, and fresh bone blanks remain beside the mould.',
              },
              {
                kind: 'exit',
              },
            ],
            customThreshold: {
              name: quarryExtractionCollar.name,
              requiresSublime: true,
              threshold: 3,
              steps: [
                {
                  kind: 'text',
                  text: 'Both lifting pins slide through the checking frame. You carry the collar up to the working gap, close it beneath the crystal’s arms and take up the lifting chains until the pins bear evenly.',
                },
              ],
            },
            sublime: [
              {
                kind: 'text',
                text: 'The checking pins will not seat level in both lifting eyes. You remove the uneven lining and set it in the scrap tray. The braces still hold the crystal, and fresh bone blanks remain beside the mould.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'release',
      x: 1.8,
      y: 5.6,
      chamber: {
        kind: 'event',
        name: 'The Release Plate',
        description: 'The final latch opens only while both crystal arms discharge safely.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You follow the lifting chains to the final release plate. A paired receiver sits between two channels from the crystal’s arms. The outer receivers divert the excess discharge while the central pair holds the latch open. You need all of them lit before you can lower the crystal past the stone braces.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Extraction Release',
            layout: `
  .  . . a6 . . .
  .  . # .  # . .
  .  . . #  . . .
  a4 . . .  . . a4
  .  . . .  . . .
  .  . . s6 . . .
  `,
            pool: {
              nodes: [
                { nodeId: 'splitTwoFull', count: 1 },
                { nodeId: 'forkLeft', count: 4 },
                { nodeId: 'forkRight', count: 4 },
                { nodeId: 'splitTwo', count: 4 },
                { nodeId: 'mergeCornerLeft', count: 4 },
                { nodeId: 'turnLeft', count: 4 },
                { nodeId: 'mergeCornerRight', count: 4 },
                { nodeId: 'turnRight', count: 4 },
              ],
              glyphs: [],
            },
            winCondition: [
              {
                glyph: 'a4',
                minActivated: 2,
              },
              {
                glyph: 'a6',
                minActivated: 1,
              },
            ],
            flagPrefix: 'hangingQuarryRelease',
            success: [
              {
                kind: 'text',
                text: 'Light reaches the paired receiver from opposite sides. The last locking pin slides free beneath your hand. You lower the crystal into its cradle, where the padded bed takes its weight and leaves the narrow base exposed.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'The receivers fade before the release catches. You withdraw your qi and leave the supports locked.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'extraction',
      x: 1.65,
      y: 3.8,
      chamber: {
        kind: 'event',
        name: 'The Extraction Cradle',
        description: 'The supported crystal’s narrow base is exposed above a cutting tray.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The crystal rests in the cradle beneath its collar. You can now reach the pale mineral neck that joins the usable shard to the coarse stone below. A row of bone cutting wedges lies beside a groove scratched around the neck. You warm the wedges with your crafting flame and feed qi through the stem while working them into the marked cut.',
          },
          {
            kind: 'crafting',
            recipe: twinBoughExtractionRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 0,
            useCurrentBackground: true,
            forceSublimeCrafting: true,
            basic: [
              {
                kind: 'text',
                text: 'A cutting wedge cracks before the mineral neck separates. You withdraw the broken wedge and let the qi settle. The shard remains intact in its cradle, with spare wedges in the tray.',
              },
              {
                kind: 'exit',
              },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'A cutting wedge cracks before the mineral neck separates. You withdraw the broken wedge and let the qi settle. The shard remains intact in its cradle, with spare wedges in the tray.',
              },
              {
                kind: 'exit',
              },
            ],
            failed: [
              {
                kind: 'text',
                text: 'A cutting wedge cracks before the mineral neck separates. You withdraw the broken wedge and let the qi settle. The shard remains intact in its cradle, with spare wedges in the tray.',
              },
              {
                kind: 'exit',
              },
            ],
            customThreshold: {
              name: twinBoughShard.name,
              requiresSublime: true,
              threshold: 4,
              steps: [
                {
                  kind: 'text',
                  text: 'The mineral neck separates into the tray. You draw the branching shard from its collar and feed a narrow thread of qither into its stem. Two beams emerge from the arms, each carrying the full strength of the incoming flow.',
                },
                {
                  kind: 'addItem',
                  item: {
                    name: twinBoughShard.name,
                  },
                  amount: '1',
                },
              ],
            },
            sublime: [
              {
                kind: 'text',
                text: 'A cutting wedge cracks before the mineral neck separates. You withdraw the broken wedge and let the qi settle. The shard remains intact in its cradle, with spare wedges in the tray.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
  ],
  connections: [
    {
      src: 'entrance',
      dst: 'upper',
      waypoints: [
        { x: 2.7, y: 1.4 },
        { x: 3.15, y: 1.05 },
      ],
    },
    {
      src: 'upper',
      dst: 'shoe',
      waypoints: [
        { x: 5.1, y: 1.35 },
        { x: 5.7, y: 1.8 },
      ],
    },
    {
      src: 'shoe',
      dst: 'nest',
      waypoints: [
        { x: 7.4, y: 2.5 },
        { x: 7.4, y: 3.2 },
      ],
    },
    {
      src: 'nest',
      dst: 'counterweight',
      waypoints: [
        { x: 7.35, y: 4.5 },
        { x: 6.85, y: 5.05 },
      ],
    },
    {
      src: 'counterweight',
      dst: 'collar',
      waypoints: [
        { x: 6.2, y: 6.0 },
        { x: 5.65, y: 6.6 },
      ],
    },
    {
      src: 'collar',
      dst: 'release',
      waypoints: [
        { x: 3.05, y: 6.9 },
        { x: 2.6, y: 6.15 },
      ],
    },
    {
      src: 'release',
      dst: 'extraction',
      waypoints: [
        { x: 1.35, y: 5.25 },
        { x: 1.3, y: 4.5 },
      ],
    },
  ],
};
