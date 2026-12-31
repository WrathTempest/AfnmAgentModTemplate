import type { GameLocation } from '../../../types/location';
import type { EventStep } from '../../../types/event';
import bg from '../../../assets/locations/bg/hangingPavilions.png';
import icon from '../../../assets/locations/icon/hangingPavilions.png';
import craftingIcon from '../../../assets/item/recipe/artefactRecipe.png';
import formationIcon from '../../../assets/item/artefact/formationCoreIV.png';
import { hangingPavilionsName } from '../locationNames';
import {
  hangingPavilionsTrialsCompleted,
  fallenRoadDiscipleChallengeHeard,
} from '../../quests/questFlags';
import { innerHalls } from './innerHalls';
import { pavilionSentinel } from '../../monsters/heavenfall/pavilionSentinel';
import { vaultCustodian } from '../../monsters/heavenfall/vaultCustodian';
import { pillarCreationRelicDropTable } from '../../items/heavenfall/trialRelics';
import { suspensionRingTrialRecipe } from '../../items/recipes/misc/suspensionRingTrialRecipe';

const trialReward: EventStep[] = [
  { kind: 'schoolBiasedDrop', table: pillarCreationRelicDropTable, count: '1' },
  {
    kind: 'flag',
    flag: hangingPavilionsTrialsCompleted,
    value: `${hangingPavilionsTrialsCompleted} + 1`,
    global: true,
  },
];

export const hangingPavilions: GameLocation = {
  name: hangingPavilionsName,
  battleArena: 'observatoryFloor',
  description:
    'Palaces hang at steep angles above the fallen city, their foundations held within enormous bronze rings. Broken walkways lead between them, disappearing into banks of cloud. Through the windows, prismatic light reveals rooms tilted against one another, with stairs continuing straight through their walls.',
  image: bg,
  icon,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  screenEffect: 'mist',
  music: 'Wastes',
  ambience: 'HighPass',
  size: 'small',
  position: { x: -2390, y: -4015 },
  unlocks: [{ location: innerHalls, condition: fallenRoadDiscipleChallengeHeard, distance: 1 }],
  mapEventSettings: { maxActive: 3, spawnMonths: { min: 3, max: 5 } },
  mapEvents: [
    {
      name: 'Falling Feathers',
      image: pavilionSentinel.image,
      mapIconScale: 0.5,
      realm: 'pillarCreation',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'At the end of a walkway between the pavilions, a jade crane stands before a pair of enormous stone doors. Wind whistles through the holes in its folded wings, rattling loose feathers against their bronze fittings. Beyond it, one of the doors has cracked from top to bottom. Through the gap, you can see a wall covered in carvings, lit by the prismatic qi drifting through the hall.',
        },
        {
          kind: 'text',
          text: 'You move closer, trying to make out the details. The carvings show chambers arranged along a winding stair, with figures fighting stone guardians and working at desks within them. Above these, the stair continues into larger halls. There is writing beneath the lowest chambers, but the angle of the broken door hides most of it. You will have to get inside to read it.',
        },
        {
          kind: 'text',
          text: 'As you approach the doors, the crane lowers its head towards you. Qi surges through its damaged wings, lifting dust from the walkway in a choking cloud. You brace against the wind as its claws leave the stone. With the narrow walkway at your back and the closed doors ahead, you ready yourself to meet its dive.',
        },
        {
          kind: 'combat',
          enemies: [pavilionSentinel],
          victory: [
            {
              kind: 'text',
              text: 'The crane falls against the doors, scattering jade feathers across the threshold. As the qi drains from its body, the doors grind apart. You step over its broken wing and enter the hall, where a small pedestal rises from the floor beneath the carvings. A relic rests in its open recess. You lift it free before turning to examine the wall.',
            },
            ...trialReward,
            {
              kind: 'text',
              text: 'Up close, you can see the same ornate formations carved into the guardians you have encountered, repeated here in miniature. The chambers around them are whole, their doorways opening onto the stair that connects each floor. You follow it upwards with your eyes. Several more trials lie above the lower rooms, but a great slab has broken away from the wall, taking the uppermost halls with it.',
            },
            {
              kind: 'text',
              text: 'You brush dust from the writing beneath the relief. It commemorates the ascension of a cultivator, dedicating the teachings they left behind to those who would follow their path. You read the passage again, leaning close to make sure you have understood. An ascender. And by the look of the markings, <i>not</i> one of the progenitors. Your eyes dart back to the opening lines, searching for a name, but that part of the stone has broken away. Whoever it was, the details have clearly been lost to time.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The crane drives you back along the walkway, its wings filling the passage with cutting wind. You stumble behind a stone support and cling to it until the gusts ease. Through the dust, you see the crane settle before the doors again. You retreat towards the neighbouring pavilion, leaving the writing beyond your reach.',
            },
          ],
        },
      ],
    },
    {
      name: 'The Walking Vault',
      image: vaultCustodian.image,
      mapIconScale: 0.5,
      realm: 'pillarCreation',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'A bronze chest slides into view through the doorway of a tilted pavilion, carried on the back of an enormous stone tortoise. You stop on the walkway as it digs its claws into the floor, hauling the chest uphill towards rows of equipment racks. Just before it reaches them, prismatic light passes through the hall. The tortoise appears at the bottom again, its claws scraping along deep furrows left by the same repeated climb.',
        },
        {
          kind: 'text',
          text: "You wait beside the doorway until it comes past again. This time, you catch sight of a relic through the chest's loose lid. Beyond it, the racks are crowded with armoured robes, weapons and talismans. Dust pours from their shelves whenever the hall shifts, but the equipment gleams beneath it. Even from here, you can feel the qi held within those treasures. You step inside, keeping close to the wall as the tortoise begins another climb.",
        },
        {
          kind: 'text',
          text: 'Its head turns towards you before you reach the first rack. Plates slide up from beneath its shell, locking over the chest with a series of heavy clicks. You look from its armoured back to the gouges in the floor as it plants its feet and swings around. The guardian may be trapped in the damaged formation, but it can still keep you from its charge.',
        },
        {
          kind: 'combat',
          enemies: [vaultCustodian],
          victory: [
            {
              kind: 'text',
              text: 'The tortoise collapses with its shell hanging open. You catch the chest as it slides from its back and brace it against the wall, then lift the relic from within. The lid crumbles in your hand as prismatic light washes through the hall again. You put your prize away and hurry uphill to the racks while they are still within reach.',
            },
            ...trialReward,
            {
              kind: 'text',
              text: 'The first robe you pull down has four sleeves. You spread it across the shelf, examining the channels sewn through its lining. Each sleeve carries its own protective glyphs, joined across the shoulders to the rest of the garment. Beside it hangs a harness with openings for wings, then a long coat fitted around a serpentine body. Human robes occupy a smaller rack between them, bearing the same intricate work.',
            },
            {
              kind: 'text',
              text: 'You have seen depictions of strange cultivators elsewhere in the ruins. Here are clothes made to fit them, complete with the same protections you would seek for yourself. Whoever stocked this hall expected all of them to claim its treasures. You reach for one of the human robes as the shelves begin to shimmer. Before you can take anything, the whole rack collapses into prismatic light.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The tortoise drives you down the sloping floor, its shell scraping both walls. You tumble through the doorway onto the walkway outside. Its claws stop at the threshold, close enough for you to see chips of tile wedged between them. You drag yourself out of reach before it turns back towards the racks.',
            },
          ],
        },
      ],
    },
    {
      name: 'Weight of a Palace',
      image: craftingIcon,
      mapIconScale: 0.5,
      realm: 'pillarCreation',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'A miniature palace hangs above a workbench in one of the open pavilions. You pause at the window to watch it rise within three copper rings, its tiny roof tiles catching the light. Then it tilts sharply and strikes the bench. The sound makes you wince. Several tiles fall loose, hanging in the air around the model as the rings begin lifting it again.',
        },
        {
          kind: 'text',
          text: 'Inside, you find a diagram laid out beside the model, with tools and copper blanks held in shallow trays. The diagram shows the rings supporting the palace evenly. On the bench, the lowest ring passes straight through the wood, its channels spilling qi into the table legs. You crouch to look beneath it. The damaged ring flickers where it crosses the bench, trapped between the surface and the space below.',
        },
        {
          kind: 'text',
          text: 'There is room to fit a replacement beneath the palace. You compare the diagram with the enormous rings visible through the window, recognising the arrangement that keeps the pavilions aloft. This is a small working example of the same formation. The final panel shows a completed ring in the testing cradle, beside an open reward compartment. You secure a copper blank in the clamp and begin measuring out its channels. The palace strikes the bench again, shaking dust from the diagram.',
        },
        {
          kind: 'crafting',
          recipe: suspensionRingTrialRecipe.name,
          basicCraftSkill: 1,
          perfectCraftSkill: 2,
          sublimeCraftSkill: 2,
          forceSublimeCrafting: true,
          useCurrentBackground: true,
          customThreshold: {
            name: 'Trial Standard',
            threshold: 4,
            steps: [
              {
                kind: 'text',
                text: 'You fit your ring into the cradle and feed qi through its channels. The palace rises evenly this time, lifting its fallen tiles from the air around it. They settle back into the roof as the formation completes its cycle. Beneath your hands, the reward compartment opens. You take the relic from its socket, still watching the model for any sign of a tilt.',
              },
              ...trialReward,
              {
                kind: 'text',
                text: 'Light spreads beyond the palace, forming streets and neighbouring buildings above the bench. You recognise the pavilion across the walkway, standing upright beside an intact bridge. Farther down, a broad court lies beneath a bell tower. You lean over the model, following the route you climbed from the camp. In this view, the buildings stand close together, their foundations supported by rings joined through a continuous formation.',
              },
              {
                kind: 'text',
                text: 'The streets continue beyond the buildings you recognise. More districts take shape, extending past the edge of the workbench until their farthest towers are too small to distinguish. You look out at the wreckage hanging above the Wastes, then back at the little cluster containing this workshop. All the ruins that fell, enough to draw cultivators from across the region, occupy only a tiny corner of the model.',
              },
            ],
          },
          perfect: [
            {
              kind: 'text',
              text: 'The palace rises from the cradle, but one side of your ring brightens faster than the other. You catch the model as it tips and lower it onto the bench. Light remains over the uneven channel, showing you where the work fell short of the diagram. You remove the ring from the cradle. The reward compartment stays closed.',
            },
          ],
          basic: [
            {
              kind: 'text',
              text: 'Qi leaks from your ring before it reaches the third glyph. The palace shudders in the cradle, its roof scraping against the upper supports. You cut off the flow and lift out the ring by its cool edge. A scorched groove runs across the unfinished channel. You set it beside the diagram and leave the tools in their tray.',
            },
          ],
          failed: [
            {
              kind: 'text',
              text: 'Your tool breaks through the inner edge of the ring, cutting across two channels. When you try to feed qi through them, the copper twists in the clamp and snaps. You pull your hands clear of the hot metal, then loosen the clamp once it has cooled. The broken ring comes away in two pieces.',
            },
          ],
        },
      ],
    },
    {
      name: 'Beyond the Window',
      image: formationIcon,
      mapIconScale: 0.5,
      realm: 'pillarCreation',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'Snow blows from a window beside the walkway, settling on your sleeves before it melts. You stop to look inside. Beyond the sill lies a chamber white with frost, with another window opening onto a sunlit garden. A relic rests on a table among the plants. As you lean closer, the garden slides out of view behind the chamber wall, then slowly reappears. The rooms are shifting against each other.',
        },
        {
          kind: 'text',
          text: 'You brush snow from the stone frame and uncover a row of carved directions. They name chambers, gardens and teaching halls, each beside a small drawing of its entrance. Several drawings show the same buildings you can see hanging across the gaps outside. This opening once led to all of them. You run your fingers along the worn edge beneath the writing, imagining cultivators passing between those distant halls as easily as walking into the next room.',
        },
        {
          kind: 'text',
          text: 'Below the directions, the formation controlling the passage has broken into three pieces. Some of its nodes still shine, though others lie loose among the fallen stone. Each faltering pulse sends the garden drifting behind the snowy wall again. The passage is still trying to connect the rooms. You gather the loose pieces and kneel beneath the frame, sheltering your hands from the cold. If you can restore it, you can follow one of the routes its builders left behind.',
        },
        {
          kind: 'formationPuzzle',
          displayName: 'Separated Chambers',
          flagPrefix: 'hangingPavilionsSeparatedChambers',
          layout: `
            # # # # # _ _ _ # # # # #
            # # # pi1 # _ _ _ # pi2 # # #
            # . . . # _ _ _ # . . . #
            # s2 # # # _ _ _ # # # s4 #
            # # # # # _ _ _ # # # # #
            _ _ _ _ _ _ _ _ _ _ _ _ _
            _ _ _ _ # a6 # a6 # _ _ _ _
            _ _ _ _ # . . . # _ _ _ _
            _ _ _ _ po1:> . . . po2:< _ _ _ _
            _ _ _ _ # # # # # _ _ _ _
          `,
          pool: {
            nodes: [
              { nodeId: 'mergeOpposite', count: 1 },
              { nodeId: 'splitTwoFull', count: 1 },
              { nodeId: 'turnLeft', count: 3 },
              { nodeId: 'turnRight', count: 3 },
            ],
            glyphs: [],
          },
          winCondition: [{ glyph: 'a6', minActivated: 2 }],
          success: [
            {
              kind: 'text',
              text: 'Both glyphs brighten, and the garden stops moving beyond the frosted chamber. You climb over the sill, boots crunching through snow, and cross to the second window. Warm air meets you on the other side. You reach the table with snow still clinging to your clothes and take the relic from beside a shallow pool.',
            },
            ...trialReward,
            {
              kind: 'text',
              text: 'Through the broken garden wall, you spot the walkway where you were kneeling. It lies across a broad gap, far beyond the width of the chamber you just crossed. Snow spills from a separate pavilion below it. You turn back to the window beside the table. The snowy room is still there, close enough for you to touch its sill. You passed between three buildings in a few steps, crossing none of the open sky between them.',
            },
            {
              kind: 'text',
              text: 'You remember the smashed corridor below, where a stone thrown into one doorway came back out through another. Here, you have changed where a passage leads by restoring its formation. You look towards the higher pavilions, where broken bridges end over empty air. Some of those buildings may still be reachable through rooms like these. You return through the snowy chamber, checking the coloured nodes beneath the sill before stepping onto the walkway.',
            },
          ],
          failure: [
            {
              kind: 'text',
              text: 'One of the glyphs flickers, but the flow dies before both can hold. Beyond the window, the garden slips behind the chamber wall again. Your fingers ache with cold as you lift the loose nodes from their sockets and set them on the sill. You pull your sleeves over your hands and head back along the walkway.',
            },
          ],
        },
      ],
    },
  ],

  worldMap: { generation: 'variant' },
};

innerHalls.unlocks.push({ location: hangingPavilions, condition: '1', distance: 1 });
