import worldMapArt from './../../../assets/worldMap/appearances/heavenfall-wreckage/fallen-court/variant.png';
import type { GameLocation } from '../../../types/location';
import bg from '../../../assets/locations/bg/fallenCourt.png';
import icon from '../../../assets/locations/icon/fallenCourt.png';
import { fallenCourtName } from '../locationNames';
import type { EventStep } from '../../../types/event';
import { heavenfallGatekeeper } from '../../monsters/heavenfall/heavenfallGatekeeper';
import { bronzeBellWarden } from '../../monsters/heavenfall/bronzeBellWarden';
import { coreFormationRelicDropTable } from '../../items/heavenfall/trialRelics';
import { cinderDeskTrialRecipe } from '../../items/recipes/misc/cinderDeskTrialRecipe';
import craftingIcon from '../../../assets/item/recipe/artefactRecipe.png';
import formationIcon from '../../../assets/item/artefact/formationCoreIV.png';
import { fallenCourtTrialsCompleted, hangingPavilionsUnlocked } from '../../quests/questFlags';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { hangingPavilions } from './hangingPavilions';

const trialReward: EventStep[] = [
  {
    kind: 'schoolBiasedDrop',
    table: coreFormationRelicDropTable,
    count: '1',
  },
  {
    kind: 'flag',
    flag: fallenCourtTrialsCompleted,
    value: `${fallenCourtTrialsCompleted} + 1`,
    global: true,
  },
];

export const fallenCourt: GameLocation = {
  name: fallenCourtName,
  battleArena: 'tomb',
  description:
    'A fallen bronze bell lies across the cracked paving of this court. Wooden walkways bridge gaps between the surrounding halls, where golden qi runs through channels cut into the stone. Through the broken outer walls, you can see more buildings hanging above the Wastes.',
  image: bg,
  icon,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  screenEffect: 'dust',
  music: 'Wastes',
  ambience: 'WindsweptRuins',
  size: 'small',
  position: { x: -2470, y: -3726 },
  unlocks: [{ location: hangingPavilions, condition: hangingPavilionsUnlocked, distance: 1 }],
  mapEventSettings: { maxActive: 3, spawnMonths: { min: 3, max: 5 } },
  mapEvents: [
    {
      name: 'The Wrong Gate',
      image: heavenfallGatekeeper.image,
      mapIconScale: 0.5,
      realm: 'coreFormation',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'The fallen ruins stand silently around you as you explore their depths. Prismatic light spills from doorways, fractured rooms hang suspended overhead, and everything pulses with an ancient qi, humming faintly with barely-contained power.',
        },

        {
          kind: 'text',
          text: 'Up ahead the air flashes and twists. Then, suddenly, there is something new in its place. An enormous stone figure kneeling before a closed gate with a relic cupped in one hand. Its surface is inscribed with intricate formations of a style you have never seen used before. An ornate, almost archaic pattern. As you watch it shifts and stands, tablets appearing around it as the hulking creature turns towards you and raises its blade.',
        },
        {
          kind: 'combat',
          enemies: [heavenfallGatekeeper],
          victory: [
            {
              kind: 'text',
              text: 'The guardian crashes to its knees, scattering chips of stone across the bridge, before breaking apart into azure light. You take the prize from its body as you look around at the tablets left behind after its death.',
            },
            ...trialReward,
            {
              kind: 'text',
              text: 'The tablets are carved with intricate patterns. They depict a man in strange tasseled robes pulling qi around himself, before it turns to lightning. Another stands above a sea of kneeling figures, before vanishing through an opening filled with strange beasts. Another depicts a woman with cat-like features clasping the arm of what looks to be a man of stone, both connected by fine lines to cultivators clad in the same ornate tasseled robes.',
            },
            {
              kind: 'text',
              text: 'Before you can study the rest, the prismatic light shimmers over them and they break apart, emptying the room once more.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'You stagger back towards the entrance, catching the jade railing to keep yourself upright. Heat strikes your face as you tumble through the doorway into the court. The guardian follows as far as the threshold, where its reaching hand breaks apart into blue qi.',
            },
          ],
        },
      ],
    },
    {
      name: 'Bell Debt',
      image: bronzeBellWarden.image,
      mapIconScale: 0.5,
      realm: 'coreFormation',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'A man calls for help from a roofless hall beside you. You hurry to the entrance and find him slumped against a pillar, blood soaking through his torn sleeve. Bands of golden qi grip his wounded arm, tightening as he tries to rise. An enormous bronze puppet stands between him and the door, its bell-shaped body supported on three squat legs. The clapper hanging from its arm swings slowly above his head, humming with enough qi to make your teeth ache.',
        },
        {
          kind: 'speech',
          character: genericMaleCultivator.name,
          pose: 'worried',
          nameOverride: 'Treasure Hunter',
          text: `"Please, help me!" He reaches towards you with his free hand. "It attacked me when I took the relic. I put it back, but it keeps following me!"`,
        },
        {
          kind: 'text',
          text: 'You take his hand and pull him clear of the pillar. As he struggles towards the doorway, the guardian turns to face you, its bronze body covered in densely packed carvings. Golden qi runs between the figures and into its heavy arm. You move back from the wounded man as the puppet raises its clapper towards you.',
        },
        {
          kind: 'combat',
          enemies: [bronzeBellWarden],
          victory: [
            {
              kind: 'text',
              text: 'The guardian collapses, splitting its bronze body against the floor. The ringing in your ears takes longer to fade. Through it, you hear the injured cultivator calling to you from the doorway. He is pressing a wad of cloth against his arm, where the golden bands have broken apart. Blood seeps between his fingers as he points past you towards an alcove in the wall.',
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'worried',
              nameOverride: 'Treasure Hunter',
              text: `"The relic is in there. Please, take it." He leans against the doorframe. "Thank you. I used my last healing elixir before you came. I thought I was going to die here."`,
            },
            {
              kind: 'text',
              text: 'You retrieve the relic from the alcove, then crouch beside the broken puppet to examine its carvings. They depict a figure drawing light from its own chest into its open hands. Within one palm, the light takes the shape of a human, its arms and legs still trailing back into the glow. In the other, a horned beast is forming in the same way, its head and forelegs emerging from the light gathered between the fingers.',
            },
            ...trialReward,
            {
              kind: 'text',
              text: "Farther around the bronze, the human and beast stand beneath the figure's lowered hands. More creatures surround them, from small winged shapes to enormous, coiled bodies. Each has a bright point carved within its chest, joined by a fine line to the light inside the larger figure. You follow several of the lines across the metal before rising to help the injured cultivator over the fallen lintel and out into the court.",
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'You stagger towards the doorway, barely able to hear the wounded cultivator calling to you. He catches your sleeve and helps you over the threshold as the bell sounds again. You lean against each other, struggling away from the hall until the golden bands loosen enough to let you circulate your qi. Behind you, the guardian returns to the alcove where the relic lies.',
            },
          ],
        },
      ],
    },
    {
      name: 'Cinder Desk',
      image: craftingIcon,
      mapIconScale: 0.5,
      realm: 'coreFormation',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'Heat spills from an open workshop as you explore the court. Inside, a bronze hand is carving a piece of jade at a workbench. A furnace flickers in and out of existence around the same bench, engulfing the unfinished carving in flames whenever it appears. Burnt fragments lie heaped beneath the hand, which keeps taking fresh jade and starting again. The smell catches in your throat as you look for a way past the fire.',
        },
        {
          kind: 'text',
          text: 'An unused desk stands against the opposite wall, clear of the flames. You approach it and examine the slate mounted above it. Carvings show a four-armed craftsman cutting a pattern into a flat piece of jade, from preparing its surface to finishing the final glyph. The last picture shows the completed carving placed in a tray, with a drawer opening beneath it to reveal a relic. The desk before you has the same tray and closed drawer.',
        },
        {
          kind: 'text',
          text: 'You lift the example carving from the tray and pass a little qi through it. Its channels carry the flow smoothly, even through the finest cuts. Matching that work will take care, but the slate gives you the pattern and the desk holds enough materials for an attempt. You set the example where you can study it as you work and take up the carving tools. Across the room, another piece of jade cracks in the heat.',
        },
        {
          kind: 'crafting',
          recipe: cinderDeskTrialRecipe.name,
          basicCraftSkill: 1,
          perfectCraftSkill: 2,
          sublimeCraftSkill: 2,
          forceSublimeCrafting: true,
          useCurrentBackground: true,
          customThreshold: {
            name: 'Trial Standard',
            threshold: 2,
            steps: [
              {
                kind: 'text',
                text: 'Your finished carving holds qi cleanly through the final glyph. You place it in the tray beside the example, where thin channels carry a pale light across both pieces of jade. The tray draws your work into the desk, and you hear a drawer opening beneath it. Inside, a relic rests on a bed of jade shavings. You lift it out and put it away.',
              },
              ...trialReward,
              {
                kind: 'text',
                text: 'Light spreads through the teaching slate, illuminating a diagram beneath the carving lesson. A seated figure fills its centre, with an intricate pattern showing the flow of qi through its body. Six smaller figures surround it. One draws blood around its hands, another raises flowering branches. The others strike with golden fists, wield a blade, gather clouds, and hold a cluster of stars between their palms. Within each body, a portion of the central pattern has been copied.',
              },
              {
                kind: 'text',
                text: 'You lean closer to compare them. The pattern within the sword wielder stops halfway through a turn. In the larger diagram, that turn continues into a section copied within the figure holding stars. You follow another line from the flowering branches, finding where it joins the pattern used by the blood wielder. All six drawings leave gaps that are filled in the larger one.',
              },
            ],
          },
          perfect: [
            {
              kind: 'text',
              text: 'You place the finished carving beside the example. Light passes across both pieces of jade, lingering where your channels differ from the original. The drawer stays closed. You examine the highlighted cuts before setting down the tools and leaving the workshop.',
            },
          ],
          basic: [
            {
              kind: 'text',
              text: 'Your carving leaks qi near the final glyph. When you place it beside the example, a pale light gathers over the flawed channel, illuminating a shallow cut. The drawer stays closed. You leave the rejected piece in the tray and put down the tools.',
            },
          ],
          failed: [
            {
              kind: 'text',
              text: 'The jade splits as you feed qi through the final glyph, scattering hot fragments across the desk. You pull your hands back, then examine the broken channels once they have cooled. A cut has gone too deep beneath the last stroke, leaving the carving unable to hold its qi. The remaining material is ruined. You set down the tools and leave the workshop, rubbing the ache from your fingers.',
            },
          ],
        },
      ],
    },
    {
      name: 'Crossed Chambers',
      image: formationIcon,
      mapIconScale: 0.5,
      realm: 'coreFormation',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'While searching the halls around the court, you come across a doorway spilling hot air and the smell of scorched wood. Inside, rows of weapon racks protrude through a furnace. You can see swords suspended within its flames, their blades flickering between solid steel and prismatic light. A workbench cuts across the racks at waist height, its tools rattling whenever the furnace flares. You stay at the threshold, trying to make sense of what you are seeing. Two rooms seem to be occupying the same space.',
        },
        {
          kind: 'text',
          text: 'Beside the doorway, a cracked jade slab carries a formation. Each surge of qi through its damaged channels sends another shimmer across the room, briefly exposing a stone pedestal beneath the workbench. A relic rests on it, close enough to reach if you could get past the furnace. You crouch beside the slab to examine the damage, keeping your face turned from the heat.',
        },
        {
          kind: 'text',
          text: 'Several nodes have been knocked loose, leaving qi to spill from their empty sockets. You gather the pieces from the rubble beneath the slab and brush grit from their grooves. Three large glyphs remain intact, but the channels between them are broken in several places. You will have to find another route through the surviving sections, joining the three incoming flows to power all three glyphs. Beyond your shoulder, metal screeches against the workbench as the rooms shift again.',
        },
        {
          kind: 'formationPuzzle',
          displayName: 'Fractured Junction',
          flagPrefix: 'fallenCourtDividedCurrent',
          layout: `
            # # # # # # _ # # # # # #
            # o6:< . . . # _ # . . . o6:> #
            # . # . . # _ # . . # . #
            # . . s2:> . . # . . s2:< . . #
            # # # # . . _ . . # # # #
            _ _ _ _ . . . . . _ _ _ _
            _ _ _ _ . . . . . _ _ _ _
            _ _ _ _ . . . . . _ _ _ _
            _ _ _ _ . . # . . _ _ _ _
            _ _ _ _ . s2 # . . _ _ _ _
            _ _ _ _ . . . . . _ _ _ _
            _ _ _ _ # . o6:v . # _ _ _ _
            _ _ _ _ # # # # # _ _ _ _
          `,
          pool: {
            nodes: [
              { nodeId: 'mergeThree', count: 1 },
              { nodeId: 'splitTwoFull', count: 2 },
              { nodeId: 'turnLeft', count: 6 },
              { nodeId: 'turnRight', count: 5 },
            ],
            glyphs: [],
          },
          winCondition: [
            { glyph: 'o6', minActivated: 3 },
          ],
          success: [
            {
              kind: 'text',
              text: 'Qi reaches the last glyph, and the furnace slides away from the weapon racks, taking the workbench with it. You flinch as its heat passes over you, then watch the workshop recede through the far wall. The pedestal stands clear. You step inside and take the relic, its bronze fittings still hot against your palm.',
            },
            ...trialReward,
            {
              kind: 'text',
              text: 'Through the wall, you can still see the workshop. Fine channels of light connect its furnace to the formation you repaired, continuing beyond it into other rooms suspended in the darkness. In one, a stone guardian waits beside a closed gate. In another, tools hang above a carving desk. As qi passes along the channels, tablets appear beside the guardian and the tools lower towards the desk. You follow the flow back towards you. Both chambers draw from the same supply as this room.',
            },
            {
              kind: 'text',
              text: 'Farther in, the channels join a thick stream of qi rising through the ruins. Broken lengths hang loose around it, spilling light into rooms that drift across one another, just as the workshop crossed this hall. You crane your neck to follow the stream towards its source, but it continues beyond the chambers you can see. How much more of this place is still buried deeper within the wreckage? The wall begins to solidify before you can make out any more. You return to the doorway, watching the last of the light fade from the stone.',
            },
          ],
          failure: [
            {
              kind: 'text',
              text: 'The damaged formation is beyond what you can repair today. You set the loose nodes beside the slab and rise, rubbing the grit from your hands. Through the doorway, the furnace swells across the pedestal again, hiding the relic in its flames. You leave the hall and head back into the court.',
            },
          ],
        },
      ],
    },
  ],

  worldMap: {
    generation: 'variant',
    art: {
      image: worldMapArt,
      region: { x: -2650, y: -3900, width: 464, height: 464 },
    },
  },
};

hangingPavilions.unlocks.push({ location: fallenCourt, condition: '1', distance: 1 });
