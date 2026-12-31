import type { MineVault } from '../../../types/mineConfig';
import background from '../../../assets/screens/mine/vaults/brokenDescent.png';
import chamberIcon from '../../../assets/screens/mine/vaults/brokenDescentChamber.png';
import { lanternheartFlame } from '../../items/flames/lanternheartFlame';
import {
  liftBrakeShoeRecipe,
  liftSuspensionCollarRecipe,
  liftWardDistributorRecipe,
} from '../../items/recipes/misc/brokenDescentRecipes';
import { coolingBrakeMetal, leakingWardChannels } from './brokenDescentCrafting';
import { shadehookSwarm } from '../../monsters/mine/shadehookSwarm';
import { umbralRam } from '../../monsters/mine/umbralRam';
import { deepeningShade } from '../../monsters/mine/deepeningShade';
import { veilRipper } from '../../monsters/mine/veilRipper';
import { shaftDevourer } from '../../monsters/mine/shaftDevourer';
export const brokenDescent: MineVault = {
  id: 'brokenDescent',
  name: 'The Broken Descent',
  background,
  entryNode: 'brake',
  entryPaths: {
    left: [{ x: -0.5, y: 1.74 }],
    top: [{ x: 1.37, y: -0.5 }],
    right: [
      { x: 1.37, y: -0.3 },
      { x: 8.7, y: -0.3 },
    ],
    bottom: [
      { x: -0.5, y: 1.74 },
      { x: -0.5, y: 8.7 },
    ],
  },
  spawn: { strata: [{ realm: 'qiCondensation', progress: 'Late' }], chance: 0.12, maxSpawns: 1 },
  nodes: [
    {
      id: 'brake',
      x: 1.37,
      y: 1.74,
      chamber: {
        kind: 'event',
        name: 'The Brake House',
        description: "A cracked brake shoe hangs beneath the maintenance lift's winding drum.",
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Your flare lights an iron winding drum beside a shaft. Far below, a larger ore lift hangs crooked between two landings, with a copper-orange flame burning inside a cage bolted to its deck. The stairs leading towards it have collapsed. You follow the edge of the shaft to a catwalk overlooking a narrow maintenance cage. Its guide rails run down to the surviving landings, offering a way to reach the flame.',
          },
          {
            kind: 'text',
            text: 'You trace the lift chain back to the winding drum and test its brake lever. A curved iron shoe shifts against the rim, split across its mounting holes. Replacing it would let you control the descent. For now, a safety pin holds the drum still, and the cage rests on a support beneath the catwalk.',
          },
          {
            kind: 'text',
            text: 'Beside the drum, you find a repair hearth stocked with iron blanks and a mould matching the broken shoe. A drawing shows how its curved face must fit against the drum. You set a blank over your crafting flame to make the replacement, keeping the drawing beside you. The thin metal cools quickly against the mould, leaving little time to finish shaping it.',
          },
          {
            kind: 'crafting',
            recipe: liftBrakeShoeRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            useCurrentBackground: true,
            buffs: [coolingBrakeMetal],
            basic: [
              {
                kind: 'text',
                text: 'The brake shoe cracks against the checking rim. You put the fragments in the scrap tray and leave the safety pin engaged. More iron blanks remain beside the repair hearth.',
              },
              { kind: 'exit' },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'You fit the new shoe beneath the lever and ease out the safety pin. The brake grips as you take up the slack chain. With the drum secured, you follow the catwalk to the anchorage above the supported cage.',
              },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The metal crumbles along the mould as it cools. You empty the fragments into the scrap tray. The safety pin remains engaged, and more iron blanks stand beside the repair hearth.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'collar',
      x: 4.7,
      y: 1.42,
      chamber: {
        kind: 'event',
        name: 'The Chain Anchorage',
        description: 'A split collar separates the lift chain from the supported maintenance cage.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You follow the catwalk to the chain anchorage above the maintenance cage. A split iron collar joins the lowest chain link to the cage roof. As you turn the cracked piece, its halves pull apart around the locking pin. The support beneath the cage is bearing its weight. Before you can lift it clear, you need a collar that will hold the chain securely.',
          },
          {
            kind: 'text',
            text: 'You take the broken collar to the bench beside the railing, where iron bars lie beside an open mould and an assembly drawing. Both replacement halves must seat flush around the chain link, with their holes aligned to take the locking pin. A tapered checking pin lets you test the fit before the collar takes the weight of the cage. You select a bar and heat it over your crafting flame.',
          },
          {
            kind: 'crafting',
            recipe: liftSuspensionCollarRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            useCurrentBackground: true,
            basic: [
              {
                kind: 'text',
                text: 'The checking pin forces the collar halves apart. You return them to the mould and leave the platform resting on its safety support. The iron bars beside the bench provide material for another attempt.',
              },
              { kind: 'exit' },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'The checking pin slides through both halves. You fit the collar around the chain and drive its locking pin home. You raise the platform clear of its safety support, then step into the cage.',
              },
            ],
            failed: [
              {
                kind: 'text',
                text: 'A collar half splits while you shape its inner groove. You clear the mould and set the fragments aside. The cage remains on its safety support, with spare iron ready on the bench.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'ward',
      x: 6.79,
      y: 1.79,
      chamber: {
        kind: 'event',
        name: 'The Ward Cage',
        description:
          "Broken jade interrupts the channels feeding the lift cage's four corner wards.",
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: "Inside the maintenance cage, you find four ward posts connected to a square plate beneath the brake handle. Shadows crawl along the guide rails below your feet. You feed qi into the plate, and the posts flare, driving the nearest shadows back. Then light spills through cracks in the plate's jade centre, and the wards fade. The shadows creep towards the cage again.",
          },
          {
            kind: 'text',
            text: 'You open the compartment beneath the seat and find spare jade, iron strips and a drawing of the ward distributor. Its four channels carry qi from the central socket to the posts. A replacement would keep the wards burning during the descent. You clear the broken jade from the housing and fit a fresh piece between the iron strips, ready to shape its channels. As you feed qi through the first joint to check its alignment, the connected posts draw heavily on your reserves.',
          },
          {
            kind: 'crafting',
            recipe: liftWardDistributorRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            useCurrentBackground: true,
            buffs: [leakingWardChannels],
            basic: [
              {
                kind: 'text',
                text: 'The distributor leaks qi through its joints and the corner posts go dark. You remove it from the housing. Spare jade and iron remain in the compartment beneath the seat.',
              },
              { kind: 'exit' },
            ],
            perfect: [
              {
                kind: 'text',
                text: "You fasten the finished distributor beneath the handle. Light travels evenly into all four posts, and the shadows withdraw from the platform's edges. You release the brake and descend until the cage meets the first intact landing. A latch secures it to the guide rail.",
              },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The jade splits as you cut the final channel. You brush the fragments from the housing. Spare jade and iron remain beneath the seat, and the cage is still secured at the upper landing.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'swarm',
      x: 6.34,
      y: 3.34,
      chamber: {
        kind: 'event',
        name: 'The Hooked Landing',
        description: 'Small hooked shadows hover above the first landing beneath the lift.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You open the cage door onto a landing scattered with broken ore baskets. Black shapes rise from beneath the baskets, each carrying an orange eye between curled folds of pale smoke. Four hooked tendrils hang beneath each body. They drift towards your flare, filling the only stairway down.',
          },
          {
            kind: 'combat',
            enemies: [shadehookSwarm],
            victory: [
              {
                kind: 'text',
                text: 'The last hooked shapes break apart against the steps. You sweep your flare over the baskets and follow the cleared stairway.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You pull the cage door shut as hooked tendrils scrape its bars. The ward posts brighten around you.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'ram',
      x: 6.03,
      y: 4.55,
      chamber: {
        kind: 'event',
        name: 'The Broken Stair',
        description: 'A broad shadow beast occupies the turn in a broken stone stair.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You descend to a turn where the outer railing has been torn away. A low black creature braces four thick legs across the steps. It lifts its wedge-shaped head and braces its hind legs. The dark skin beneath its throat stretches thin as it prepares to drive forward.',
          },
          {
            kind: 'combat',
            enemies: [umbralRam],
            victory: [
              {
                kind: 'text',
                text: "The creature's heavy head strikes the steps and dissolves into dark wisps. You pass the broken railing on the inside of the turn.",
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You climb back around the stair's upper turn. The creature's head strikes the corner below, showering the steps with stone.",
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'shade',
      x: 0.97,
      y: 4.35,
      chamber: {
        kind: 'event',
        name: 'The Cold Gallery',
        description: 'Thin shadows stream through a long-legged creature beneath the gallery roof.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Cold reaches your hands as you enter the gallery. A thin, four-legged shape stands beneath the low roof, its neck bent sideways to fit. Wisps pull free of the wall and slide between the dark folds inside its chest. Each breath thickens its limbs. It turns its narrow head towards you.',
          },
          {
            kind: 'combat',
            enemies: [deepeningShade],
            victory: [
              {
                kind: 'text',
                text: 'The folds in its chest split, releasing a cold gust across your face. You press along the gallery as the dark limbs collapse behind you.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat up the stairway while the creature folds its long legs beneath the gallery entrance. Cold vapour follows you around the corner.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'hunter',
      x: 0.87,
      y: 5.95,
      chamber: {
        kind: 'event',
        name: 'The Hanging Bridge',
        description: 'A narrow bridge crosses the shaft above the wrecked ore lift.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You test the bridge with one foot. Its chains pull tight, shaking a dark shape loose from the far anchorage. The creature lands on two short hind legs and spreads its longer forelimbs across the planks. A ward glyph on the anchorage feeds a thin glow along the handrail. Pale hooks tear through that glow before the creature springs towards you.',
          },
          {
            kind: 'combat',
            enemies: [veilRipper],
            victory: [
              {
                kind: 'text',
                text: "The creature's hooked limbs slip between the planks as its body comes apart. You cross to the broad ledge above the stranded lift.",
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You scramble back onto the stone landing. The bridge twists beneath the creature's weight, its hooked forelimbs catching the handrails.",
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'devourer',
      x: 3.37,
      y: 6.91,
      chamber: {
        kind: 'event',
        name: 'The Lower Platform',
        description: 'A broad shadow creature lies across the approach to the stranded lift.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The flame below lights a broad black body stretched across the landing. Six legs grip the stone around it. As you approach, its mouth opens and shadows stream between rows of blunt teeth. Its throat swells, pressing pale cracks through the dark skin.',
          },
          {
            kind: 'combat',
            enemies: [shaftDevourer],
            victory: [
              {
                kind: 'text',
                text: 'The swollen throat collapses. Dark vapour rolls over the platform and drops into the shaft, leaving the way to the furnace clear. You step down onto the stranded lift.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You climb back to the bridge anchorage and crouch behind the stone support. A rush of cold darkness strikes the far side.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'flame',
      x: 6.63,
      y: 6.54,
      chamber: {
        kind: 'event',
        name: 'The Furnace Cradle',
        description: 'A copper-orange flame burns inside the furnace bolted to the wrecked lift.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The lift rests across two broken beams. You brace yourself against its railing and open the furnace cage. A hopper feeds mineral grains into a shallow burner, where three copper-orange tongues surround a white-gold point of fire. The same light fills the channels leading to the cage bars.',
          },
          {
            kind: 'text',
            text: 'You close the hopper slide and tip the remaining grains into its tray. The white centre keeps burning above the empty dish, feeding light into the burner channels. You release the bracket and lift it free. A ceramic carrying case hangs beneath the furnace, its brass plate marked Lanternheart. You settle the burner inside and secure the lid before climbing back towards the maintenance cage.',
          },
          {
            kind: 'addItem',
            item: {
              name: lanternheartFlame.name,
            },
            amount: '1',
          },
        ],
      },
    },
  ],
  connections: [
    { src: 'brake', dst: 'collar', waypoints: [{ x: 2.8, y: 1.33 }] },
    { src: 'collar', dst: 'ward' },
    {
      src: 'ward',
      dst: 'swarm',
      waypoints: [
        { x: 7.45, y: 2.35 },
        { x: 7.08, y: 2.96 },
      ],
    },
    {
      src: 'swarm',
      dst: 'ram',
      waypoints: [
        { x: 6.94, y: 3.55 },
        { x: 6.78, y: 4.12 },
      ],
    },
    {
      src: 'ram',
      dst: 'shade',
      waypoints: [
        { x: 5.1, y: 4.43 },
        { x: 2.15, y: 4.22 },
      ],
    },
    {
      src: 'shade',
      dst: 'hunter',
      waypoints: [
        { x: 0.4, y: 5.1 },
        { x: 0.4, y: 5.45 },
      ],
    },
    {
      src: 'hunter',
      dst: 'devourer',
      waypoints: [
        { x: 1.5, y: 6.24 },
        { x: 2.4, y: 6.6 },
      ],
    },
    {
      src: 'devourer',
      dst: 'flame',
      waypoints: [
        { x: 4.9, y: 6.9 },
        { x: 5.9, y: 6.8 },
      ],
    },
  ],
};
