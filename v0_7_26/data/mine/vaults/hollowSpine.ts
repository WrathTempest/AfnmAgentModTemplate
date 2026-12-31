import type { MineVault } from '../../../types/mineConfig';
import background from '../../../assets/screens/mine/vaults/hollowSpine.png';
import chamberIcon from '../../../assets/screens/mine/vaults/hollowSpineChamber.png';
import { sutureback } from '../../monsters/mine/sutureback';
import { marrowglassScorpion } from '../../monsters/mine/marrowglassScorpion';
import { blindMarrowLeech } from '../../monsters/mine/blindMarrowLeech';
import {
  fossilMarrowFleshPill,
  fossilMarrowEyesPill,
  fossilMarrowMusclesPill,
  fossilMarrowMeridiansPill,
  fossilMarrowDantianPill,
  fossilMarrowInsightPill,
} from '../../items/pills/consumablePills/fossilMarrowPill';
import {
  boneglassNeedleRecipe,
  marrowFilterRecipe,
  marrowVesselRecipe,
} from '../../items/recipes/misc/hollowSpineRecipes';
import { boneglassNeedle, marrowFilter, marrowVessel } from '../../items/treasure/hollowSpineTools';
import { brittleBoneglass, unsettledMarrow, vesselPressure } from './hollowSpineCrafting';

export const hollowSpine: MineVault = {
  id: 'hollowSpine',
  name: 'The Hollow Spine',
  background,
  entryNode: 'burrow',
  entryPaths: {
    left: [{ x: -0.5, y: 1.38 }],
    top: [{ x: 0.62, y: -0.5 }],
    right: [
      { x: 0.62, y: -0.3 },
      { x: 8.7, y: -0.3 },
    ],
    bottom: [
      { x: -0.5, y: 1.38 },
      { x: -0.5, y: 8.7 },
    ],
  },
  spawn: { strata: [{ realm: 'coreFormation', progress: 'Late' }], chance: 0.12, maxSpawns: 1 },
  nodes: [
    {
      id: 'burrow',
      x: 0.62,
      y: 1.38,
      chamber: {
        kind: 'event',
        name: 'The Bone Burrow',
        description: 'Mineral-coated silk stretches across a fracture in the entrance gallery.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Your flare catches pale rings in the broken wall. You step through them onto a ledge cut into bone. Ribs larger than watchtowers curve above a gulf, with narrow stairs descending along their inner faces. Across the opening, a row of hollow vertebrae lies beneath the lowest gallery.',
          },
          {
            kind: 'text',
            text: 'Lettering above the passage names this place the Marrow Medicine Repository. Far below, a stone door fills the mouth of the largest vertebra. Two bands of sealing script shine across it, each connected to a carved channel running along one of the galleries. An instruction beneath the name tells you to release both gallery seals before operating the plate beside the door.',
          },
          {
            kind: 'text',
            text: 'A hooked leg moves in the fracture above you. A flat-bodied creature lowers itself across the passage, drawing a sling of silk tight beneath its abdomen. When it reaches for you, its belly pulls clear of the strands.',
          },
          {
            kind: 'combat',
            enemies: [sutureback],
            victory: [
              {
                kind: 'text',
                text: 'The creature’s hooked legs fold against the wall. You cut the slack strands away from the steps and descend into the gallery.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You back into the breached rib and squeeze through the narrow cut. The hooked legs scrape the opening behind you.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'sternal',
      x: 3.43,
      y: 1.82,
      chamber: {
        kind: 'event',
        name: 'The Sternal Seal',
        description: 'The repository’s outer release plate controls access to both gallery seals.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The channels you saw from the entrance meet at a circular plate between the stairways. Each passes beneath a stone bar across the steps before continuing towards the spinal door. You brush grit from a label identifying the plate as the outer release. Several inscribed pieces lie in the recess below, their edges chipped where they have pulled free of their sockets.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Sternal Seal',
            layout: `
              .    o2   .    o6   .    o2   .
              .    .    .    .    .    .    .
              .    .    .    .    .    .    .
              .    .    .    C    .    .    .
              .    .    .    .    .    .    o2:>
              .    .    .    .    .    .    .
              _    .    .    s9   .    .    _
            `,
            pool: {
              nodes: [
                { nodeId: 'splitThree', count: 1 },
                { nodeId: 'turnRight', count: 1 },
                { nodeId: 'turnLeft', count: 1 },
                { nodeId: 'forkRight', count: 2 },
                { nodeId: 'forkLeft', count: 1 },
              ],
              glyphs: [],
            },
            winCondition: [
              { glyph: 'o2', minActivated: 3 },
              { glyph: 'o6', minActivated: 1 },
            ],
            flagPrefix: 'hollowSpineSternalPuzzle',
            success: [
              {
                kind: 'text',
                text: 'Light holds across the plate. The stone bars withdraw from the stairways, exposing the two gallery routes. You watch a pulse travel down each channel towards the bands across the spinal door. Both bands still shine.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'You step back from the plate. The stone bars remain across both stairways.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'splitRib',
      x: 2.03,
      y: 2.72,
      chamber: {
        kind: 'event',
        name: 'The Split Rib',
        description: 'A fracture cuts through the western gallery beneath a narrow stone bridge.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The western seal channel breaks at a fracture beneath the bridge. You kneel beside it and press a palm against the slab. Grit falls as it shifts. On either bank, the channel ends at a broken socket, with a spindle-shaped glyph between them on the exposed support stone. One small receiver still glows beneath the near bank.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Split Rib',
            layout: `
              .    s8:v .    o7   .    .    .
              .    .    .    .    .    .    .
              .    .    .    .    .    .    .
              .    .    .    Y    .    .    s2:<
              .    .    .    .    .    .    .
              .    .    .    .    .    .    .
              .    o2:v .    .    .    o2:v .
            `,
            pool: {
              nodes: [
                { nodeId: 'splitTwo', count: 2 },
                { nodeId: 'turnRight', count: 3 },
                { nodeId: 'mergeCornerLeft', count: 1 },
                { nodeId: 'turnLeft', count: 1 },
              ],
              glyphs: [],
            },
            winCondition: [
              { glyph: 'o7', minActivated: 1 },
              { glyph: 'o2', minActivated: 2 },
            ],
            flagPrefix: 'hollowSpineSplitRibPuzzle',
            success: [
              {
                kind: 'text',
                text: 'Light leaves the spindle through both cross-channels. You feel the bridge settle beneath your hand as its supporting seals take the strain. Beyond the fracture, the western channel lights as far as the shutter beneath the needle bench.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'The slab shifts beneath your palm. You lift your hand and step away from the fractured edge.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'needle',
      x: 0.74,
      y: 3.57,
      chamber: {
        kind: 'event',
        name: 'The Needle Bench',
        description: 'Boneglass blanks lie beside a hollow needle mould and a checking plate.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The stairs below the bench end at a stone shutter. A piston holds its counterweight above the floor, with dark oil visible through a glass strip in the pressure housing. The drain socket is empty. Beside it lies a broken glass needle, its bore collapsed around a bead of the same oil.',
          },
          {
            kind: 'text',
            text: 'You uncover a needle mould, a checking plate and a box of boneglass blanks on the bench. A stone sheet shows the needle seated in a drain like this one. A second drawing shows the same needle fitted beneath an oval marrow capsule. The blanks flake along their edges as you turn them in the light.',
          },
          {
            kind: 'crafting',
            recipe: boneglassNeedleRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 0,
            forceSublimeCrafting: true,
            useCurrentBackground: true,
            buffs: [brittleBoneglass],
            customThreshold: {
              name: boneglassNeedle.name,
              requiresSublime: true,
              threshold: 1,
              steps: [
                {
                  kind: 'text',
                  text: 'The finished needle passes through the checking plate. You slide it into the drain housing and turn its collar. Dark oil threads through the bore into the gutter. The piston retracts as the housing empties, allowing the counterweight to sink and lift the shutter. You rinse the needle and pack it in the padded case beside the mould.',
                },
              ],
            },
            basic: [
              {
                kind: 'text',
                text: 'The needle catches against the checking plate. You return it to the mould and recover the boneglass for another attempt.',
              },
              { kind: 'exit' },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'The needle catches against the checking plate. You return it to the mould and recover the boneglass for another attempt.',
              },
              { kind: 'exit' },
            ],
            sublime: [
              {
                kind: 'text',
                text: 'The needle catches against the checking plate. You return it to the mould and recover the boneglass for another attempt.',
              },
              { kind: 'exit' },
            ],
            failed: [
              {
                kind: 'text',
                text: 'A crack runs along the needle as you lift it from the mould. You lay the broken pieces in the scrap tray. The shutter still blocks the stairs below the bench.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'nest',
      x: 1.02,
      y: 5.02,
      chamber: {
        kind: 'event',
        name: 'The White Nest',
        description: 'A translucent scorpion occupies the alcove above the settling basin.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You hear a hard crack inside the alcove. A translucent scorpion holds a small cave beetle in one claw, driving its sting through a split in the shell. It drops the beetle as your flare lights its abdomen. The claws fold across its body while its tail remains raised towards you.',
          },
          {
            kind: 'combat',
            enemies: [marrowglassScorpion],
            victory: [
              {
                kind: 'text',
                text: 'The scorpion’s claws drop against the floor. You step around its curled tail and descend to the settling basin.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat up the stairs and squeeze between two close-set rail posts onto the landing. A claw scrapes the stone beside your heel as you pull clear. The scorpion wedges its broad body against the posts below you.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'filter',
      x: 2.35,
      y: 5.79,
      chamber: {
        kind: 'event',
        name: 'The Settling Basin',
        description: 'A ceramic mould rests beside channels clogged with fine mineral grit.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Cloudy liquid covers the lowest steps beyond the basin. Grey grit has packed around the drain wheel beneath a cracked ceramic filter. You try the wheel, but it jams after half a turn. Through the broken disc, you can see sediment wedged between its teeth.',
          },
          {
            kind: 'text',
            text: 'A drawing beside the basin shows a disc seated above the release, keeping sediment out of its teeth. The same fitting appears beneath a marrow capsule in the margin. Under the bench stand its mould and a deep vat of ceramic slip. The exposed surface thickens and loosens as you stir a little qi through it.',
          },
          {
            kind: 'crafting',
            recipe: marrowFilterRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 0,
            forceSublimeCrafting: true,
            useCurrentBackground: true,
            buffs: [unsettledMarrow],
            customThreshold: {
              name: marrowFilter.name,
              requiresSublime: true,
              threshold: 2,
              steps: [
                {
                  kind: 'text',
                  text: 'You lift out the broken disc and scrape the grit from the wheel before seating your filter above it. The wheel turns freely. Liquid drains through the new disc while sediment collects on top, exposing the steps below. When the basin is empty, you rinse the filter and secure it in its carrying ring. A thin stream continues along the cleared western channel. At its far end, one of the catches beside the spinal door sinks into its housing, and the band connected to this gallery goes dark.',
                },
              ],
            },
            basic: [
              {
                kind: 'text',
                text: 'Cloudy water passes through the test disc, carrying grit into the cup beneath it. You return the failed filter to the mould and recover the material.',
              },
              { kind: 'exit' },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'Cloudy water passes through the test disc, carrying grit into the cup beneath it. You return the failed filter to the mould and recover the material.',
              },
              { kind: 'exit' },
            ],
            sublime: [
              {
                kind: 'text',
                text: 'Cloudy water passes through the test disc, carrying grit into the cup beneath it. You return the failed filter to the mould and recover the material.',
              },
              { kind: 'exit' },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The ceramic disc crumbles as you loosen its rim. You scrape the wet fragments back into the vat of slip and clean the mould.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'twisted',
      x: 5.02,
      y: 1.48,
      chamber: {
        kind: 'event',
        name: 'The Twisted Vertebra',
        description: 'An angled formation junction connects the channels inside a hollow vertebra.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You follow the eastern seal channel through a sideways arch into a hollow vertebra. Empty capsule cradles line its inner wall. Two channels converge at an angled glyph beside them, with two more leaving its opposite faces. One continues past the cradles. The other enters the housing of a stone latch across the descending stairs, where the route towards the spinal door is closed.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Twisted Vertebra',
            layout: `
              o3:< .    .    .    .    .    .
              .    .    .    .    .    .    .
              .    .    .    X    .    .    s7:<
              .    .    o3:> .    .    .    .
              .    .    .    .    .    o5:v .
              .    s3   .    .    .    .    .
            `,
            pool: {
              nodes: [
                { nodeId: 'turnRight', count: 3 },
                { nodeId: 'turnLeft', count: 3 },
                { nodeId: 'splitTwo', count: 1 },
              ],
              glyphs: [],
            },
            winCondition: [
              { glyph: 'o3', minActivated: 2 },
              { glyph: 'o5', minActivated: 1 },
            ],
            flagPrefix: 'hollowSpineTwistedPuzzle',
            success: [
              {
                kind: 'text',
                text: 'Light passes through the angled junction and along the channels beside the cradles. Frost gathers on their rims as the receivers brighten. The latch slides back into the bone. You follow the newly lit eastern channel down the exposed stairs.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'You draw your hand from the last socket. The latch remains lodged in the eastern passage.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'fourSided',
      x: 6.49,
      y: 2.46,
      chamber: {
        kind: 'event',
        name: 'The Four-sided Seal',
        description: 'Four channels meet at a square receiver set into the gallery floor.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The eastern channel divides around a square receiver set into the floor. Four branches climb the walls towards thick stone bars spanning the stairway to the kiln. Beyond them, you can see the channel continuing down towards the repository door. When you press against the nearest bar, grit trickles from its socket.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Four-sided Seal',
            layout: `
              .         s9:v      .         .         .         o2        .
              .         .         .         .         .         .         .
              .         .         .         .         .         .         .
              .         .         .         eLTRB3456 .         .         .
              .         .         .         .         .         .         .
              .         .         .         .         .         .         .
              .         .         .         s9        .         .         .
            `,
            pool: {
              nodes: [
                { nodeId: 'forkAsymmetricLeft', count: 1 },
                { nodeId: 'splitTwo', count: 2 },
                { nodeId: 'turnLeft', count: 3 },
                { nodeId: 'turnRight', count: 3 },
                { nodeId: 'splitThree', count: 1 },
                { nodeId: 'mergeOpposite', count: 1 },
                { nodeId: 'mergeCornerLeft', count: 1 },
              ],
              glyphs: [],
            },
            winCondition: [
              { glyph: 'o2', minActivated: 1 },
              { glyph: 'eLTRB3456', minActivated: 1 },
            ],
            flagPrefix: 'hollowSpineFourSidedPuzzle',
            success: [
              {
                kind: 'text',
                text: 'Light holds along all four faces of the receiver. The bars scrape back into their sockets, clearing the steps to the kiln. The eastern channel glows beyond them, running down to the reservoir below.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'The bars remain across the steps. You lift your hands from the receiver and step back.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'vessel',
      x: 7.04,
      y: 3.77,
      chamber: {
        kind: 'event',
        name: 'The Vessel Kiln',
        description: 'An ivory vessel mould stands inside a kiln cut into the fossil wall.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Hot mist hisses across the narrow stairs beneath the kiln. A collection vessel has split at the neck inside the outlet cradle, spraying liquid over the treads. The shutoff catch sits inside the coupling, behind the broken neck. You can see the catch through the crack, just beyond the reach of the long tongs resting beside the cradle.',
          },
          {
            kind: 'text',
            text: 'An open mould stands on the dry side of the kiln, beside jars of ivory paste and a stone drawing of the vessel. The drawing shows the locking rim engaging the recessed catch as the vessel turns. The same rim fits the opening beneath a marrow capsule. Channels run through both halves of the mould, narrowing around the neck where the old vessel split.',
          },
          {
            kind: 'crafting',
            recipe: marrowVesselRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 0,
            forceSublimeCrafting: true,
            useCurrentBackground: true,
            buffs: [vesselPressure],
            customThreshold: {
              name: marrowVessel.name,
              requiresSublime: true,
              threshold: 1,
              steps: [
                {
                  kind: 'text',
                  text: 'You fit the lid and run qi around the rim. The seal holds. With the tongs, you lift out the cracked receiver and seat your vessel in the cradle. Its rim catches as you turn it, shutting the valve. The spray dwindles to a few drops against the lid. You detach the vessel and check that the catch remains seated before emptying the trapped liquid into the waste channel. Once the treads have cooled, you rinse the vessel and carry it down.',
                },
              ],
            },
            basic: [
              {
                kind: 'text',
                text: 'You fit the lid, but qi leaks through the locking rim. You return the vessel to the mould and recover the material for another attempt.',
              },
              { kind: 'exit' },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'You fit the lid, but qi leaks through the locking rim. You return the vessel to the mould and recover the material for another attempt.',
              },
              { kind: 'exit' },
            ],
            sublime: [
              {
                kind: 'text',
                text: 'You fit the lid, but qi leaks through the locking rim. You return the vessel to the mould and recover the material for another attempt.',
              },
              { kind: 'exit' },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The vessel wall splits beneath the rim. You draw your qi out of the mould and lift the broken piece into the scrap tray. The cracked receiver continues to hiss over the stairs.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'returnChannel',
      x: 6.02,
      y: 5.13,
      chamber: {
        kind: 'event',
        name: 'The Return Channel',
        description: 'Two return channels loop around an unequal fork beside a locked sluice.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The eastern channel ends at a sluice above the spinal door. You brush deposits from a wedge-shaped glyph beside its handle. A broad channel leaves its upper face and a narrow one branches from its side, both winding back towards dark receivers. Beyond the sluice, liquid covers the descending steps. Its drain runs to the catch holding this gallery’s band across the repository door.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Return Channel',
            layout: `
              .    .    .    o8   .    o5   .
              .    .    .    .    .    .    .
              .    .    .    .    .    .    .
              .    .    .    U    .    .    .
              .    .    .    .    .    .    .
              .    .    .    .    .    .    .
              .    s3   .    .    .    .    s8:<
            `,
            pool: {
              nodes: [
                { nodeId: 'turnRight', count: 3 },
                { nodeId: 'splitTwo', count: 1 },
                { nodeId: 'mergeCornerLeft', count: 2 },
                { nodeId: 'turnLeft', count: 1 },
              ],
              glyphs: [],
            },
            winCondition: [
              { glyph: 'o8', minActivated: 1 },
              { glyph: 'o5', minActivated: 1 },
            ],
            flagPrefix: 'hollowSpineReturnChannelPuzzle',
            success: [
              {
                kind: 'text',
                text: 'Light holds in both return channels. The catches beneath the handle withdraw. You lift the sluice and watch the liquid drain from the steps. Below you, the stream fills the catch housing beside the spinal door. The catch sinks, and the band connected to the eastern gallery goes dark. You follow the cleared steps towards the release plate.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'The sluice handle resists your pull. You release it and turn back along the channel.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'junction',
      x: 4.28,
      y: 5.92,
      chamber: {
        kind: 'event',
        name: 'The Spinal Junction',
        description:
          'A release plate stands beneath the repository door, linked to the seals along both galleries.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        entryRequirement: {
          requiredVaultNodes: ['filter', 'returnChannel'],
          description:
            'Release the western and eastern gallery seals before opening the repository door.',
        },
        event: [
          {
            kind: 'text',
            text: 'Both bands across the repository door are dark. The gallery channels enter their catch housings on either side of the broad release plate named in the entrance instruction. You lean over its sockets and follow the deeper grooves to the gate supports. Through a gap beneath the door, wet stairs descend into the spine.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Spinal Junction',
            layout: `
              o5:< .    .    .    .    .    .
              .    .    .    K    .    .    .
              .    .    .    .    .    .    s6:<
              .    .    .    .    .    .    .
              .    s3   .    .    .    o7:v .
            `,
            pool: {
              nodes: [
                { nodeId: 'forkRight', count: 1 },
                { nodeId: 'turnRight', count: 2 },
                { nodeId: 'mergeOpposite', count: 1 },
                { nodeId: 'splitTwo', count: 1 },
                { nodeId: 'mergeCornerRight', count: 1 },
              ],
              glyphs: [],
            },
            winCondition: [
              { glyph: 'o5', minActivated: 1 },
              { glyph: 'o7', minActivated: 1 },
            ],
            flagPrefix: 'hollowSpineJunctionPuzzle',
            success: [
              {
                kind: 'text',
                text: 'Stone shutters close over the channels from both galleries. The last glyph on the release plate lights, and the repository door rises into the bone above you. Warm, mineral-scented air reaches you from the canal below. The way to the preserved medicine is open.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'You step away from the release plate. The repository door remains closed, with a thin stream dripping beneath its lower edge.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'leech',
      x: 5.16,
      y: 6.94,
      chamber: {
        kind: 'event',
        name: 'The Marrow Chamber',
        description: 'A pale annelid fills the canal inside the marrow repository.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'A pale band shifts across the wet floor ahead of you. A long, fleshy creature has its toothed mouth pressed against a cracked seal beside the canal. Light pulses through the crack. It pulls free as you reach the lowest stair, turning its open mouth towards you. Soft red folds bulge from inside the ring of teeth.',
          },
          {
            kind: 'combat',
            enemies: [blindMarrowLeech],
            victory: [
              {
                kind: 'text',
                text: 'The leech contracts against the canal wall and falls still. You step over its tapering body to reach the dry threshold beyond it.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You scramble up the spinal stairs. The creature catches the lowest tread with its mouth and drags its pale body out of the canal. Its grip slips on the wet stone, dropping it back into the water as you reach the upper landing.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'medicine',
      x: 6.82,
      y: 7.12,
      chamber: {
        kind: 'event',
        name: 'The Inner Vertebra',
        description: 'A sealed marrow capsule rests in a cradle within the hollow bone.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Beyond the released repository seal, you stand inside a hollow vertebra beneath a dark cavity lined with dried marrow. Narrow channels run from that cavity into the capsule in its stone cradle. Its own shell is still sealed, with a small drain beside a much wider opening. A filter socket sits above the drain wheel, and the wider opening has a collar matching your retrieval vessel.',
          },
          {
            kind: 'text',
            text: 'You fit the filter above the drain wheel and seat the needle in the narrow opening. As you turn the wheel, cloudy preservative runs through the ceramic and needle into a gutter beside the cradle. Grit gathers on the filter, clear of the turning teeth.',
          },
          {
            kind: 'text',
            text: 'When the flow stops, you lock the retrieval vessel beneath the wider opening and turn the release collar. Several small bundles tumble into it. You close the lid before detaching the vessel, then carry it to the dry ledge. Inside lie six bundles of oiled silk.',
          },
          {
            kind: 'text',
            text: 'You unfold the silk on a shallow bone dish beside the cradle. Each bundle holds four ivory pills crossed by reddish bands. Writing along each hem identifies the medicine wrapped inside. You drain the oil and pack the bundles for the climb back. The empty capsule drips into the gutter, and a bitter smell clings to your fingers.',
          },
          {
            kind: 'addMultipleItem',
            items: [
              { item: { name: fossilMarrowFleshPill.name }, amount: '4' },
              { item: { name: fossilMarrowEyesPill.name }, amount: '4' },
              { item: { name: fossilMarrowMusclesPill.name }, amount: '4' },
              { item: { name: fossilMarrowMeridiansPill.name }, amount: '4' },
              { item: { name: fossilMarrowDantianPill.name }, amount: '4' },
              { item: { name: fossilMarrowInsightPill.name }, amount: '4' },
            ],
          },
        ],
      },
    },
  ],
  connections: [
    {
      src: 'burrow',
      dst: 'sternal',
      waypoints: [
        { x: 1.35, y: 1.5 },
        { x: 2.06, y: 1.72 },
        { x: 2.7, y: 1.88 },
      ],
    },
    {
      src: 'sternal',
      dst: 'splitRib',
      waypoints: [
        { x: 2.96, y: 2.16 },
        { x: 2.66, y: 2.6 },
      ],
    },
    {
      src: 'splitRib',
      dst: 'needle',
      waypoints: [
        { x: 1.62, y: 3.0 },
        { x: 1.38, y: 3.48 },
      ],
    },
    {
      src: 'needle',
      dst: 'nest',
      waypoints: [
        { x: 0.78, y: 4.05 },
        { x: 0.47, y: 4.55 },
        { x: 0.72, y: 5.0 },
      ],
    },
    {
      src: 'nest',
      dst: 'filter',
      waypoints: [
        { x: 1.53, y: 5.33 },
        { x: 1.75, y: 5.65 },
      ],
    },
    {
      src: 'sternal',
      dst: 'twisted',
      waypoints: [
        { x: 3.94, y: 1.98 },
        { x: 4.26, y: 1.53 },
      ],
    },
    {
      src: 'twisted',
      dst: 'fourSided',
      waypoints: [
        { x: 5.46, y: 1.66 },
        { x: 5.95, y: 1.95 },
      ],
    },
    {
      src: 'fourSided',
      dst: 'vessel',
      waypoints: [
        { x: 6.97, y: 2.62 },
        { x: 7.12, y: 3.03 },
        { x: 6.79, y: 3.48 },
      ],
    },
    {
      src: 'vessel',
      dst: 'returnChannel',
      waypoints: [
        { x: 6.95, y: 4.35 },
        { x: 6.6, y: 4.72 },
        { x: 6.49, y: 5.12 },
      ],
    },
    { src: 'filter', dst: 'junction', waypoints: [{ x: 3.25, y: 5.75 }] },
    {
      src: 'returnChannel',
      dst: 'junction',
      waypoints: [
        { x: 5.27, y: 5.52 },
        { x: 4.78, y: 5.75 },
      ],
    },
    {
      src: 'junction',
      dst: 'leech',
      waypoints: [
        { x: 4.46, y: 6.35 },
        { x: 4.8, y: 6.75 },
      ],
    },
    {
      src: 'leech',
      dst: 'medicine',
      waypoints: [
        { x: 5.8, y: 7.3 },
        { x: 6.2, y: 7.5 },
      ],
    },
  ],
};
