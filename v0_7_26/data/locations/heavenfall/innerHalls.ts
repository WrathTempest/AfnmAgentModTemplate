import type { GameLocation } from '../../../types/location';
import type { EventStep } from '../../../types/event';
import bg from '../../../assets/locations/bg/innerHalls.png';
import icon from '../../../assets/expedition/inheritanceGroundsIcon.png';
import craftingIcon from '../../../assets/item/recipe/artefactRecipe.png';
import formationIcon from '../../../assets/item/artefact/formationCoreIV.png';
import { innerHallsName } from '../locationNames';
import { innerHallsTrialsCompleted } from '../../quests/questFlags';
import { sanctuarySentinel } from '../../monsters/heavenfall/sanctuarySentinel';
import { graftTender } from '../../monsters/heavenfall/graftTender';
import { lifeFlourishingRelicDropTable } from '../../items/heavenfall/trialRelics';
import { reservoirCollarTrialRecipe } from '../../items/recipes/misc/reservoirCollarTrialRecipe';

const trialReward: EventStep[] = [
  { kind: 'schoolBiasedDrop', table: lifeFlourishingRelicDropTable, count: '1' },
  {
    kind: 'flag',
    flag: innerHallsTrialsCompleted,
    value: `${innerHallsTrialsCompleted} + 1`,
    global: true,
  },
];

export const innerHalls: GameLocation = {
  name: innerHallsName,
  battleArena: 'trialFloor',
  description:
    'Broken galleries surround the empty heart of the inheritance. Beyond their arches, enormous teaching halls hang above the clouds, their floors interrupted by glimpses of distant rooms. Qi gathers in the bronze channels joining them, bringing fragments of the ancient trials into view.',
  image: bg,
  icon,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  screenEffect: 'mist',
  music: 'Wastes',
  ambience: 'Wind',
  size: 'small',
  position: { x: -2270, y: -4295 },
  unlocks: [],
  mapEventSettings: { maxActive: 3, spawnMonths: { min: 3, max: 5 } },
  mapEvents: [
    {
      name: 'The Farewell',
      image: sanctuarySentinel.image,
      mapIconScale: 0.5,
      realm: 'lifeFlourishing',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'You enter a ruined hall and find yourself among hundreds of kneeling cultivators. Their bodies shine faintly, the broken benches visible through their robes. At the far end, a man stands on a dais beneath an image of a vast landscape. You follow a river across it, past cities clustered along its banks, until its waters disappear around the curved edge. Above the land, clouds circle a pillar that rises beyond the limits of the image.',
        },
        {
          kind: 'text',
          text: 'You approach the dais as the man turns to face the gathering. He kneels and bows until his forehead touches the stone. The people nearest you rise, several reaching towards him, but the image breaks apart before he straightens. Light spills across the empty benches. You look up at the discs projecting it, trying to catch another glimpse of the world above him.',
        },
        {
          kind: 'text',
          text: 'The eight jade discs turn towards you. Beneath them, a many-armed guardian steps down from its pedestal, planting one broad foot across your path to the dais. You back towards a worn boundary in the paving as its palms rise. The discs close around its body, cutting off the last fragments of the recording, and you ready your techniques.',
        },
        {
          kind: 'combat',
          enemies: [sanctuarySentinel],
          victory: [
            {
              kind: 'text',
              text: 'The guardian sinks to its knees. Its discs return to their sockets around the dais, and a compartment opens beside you with a relic inside. You take it as the gathering reappears. The man finishes his bow, then sits cross-legged beneath the suspended world. You climb the steps for a closer look as light spreads through his body, revealing the same immense pillar within him.',
            },
            ...trialReward,
            {
              kind: 'text',
              text: 'The light grows until you have to shield your eyes. When you lower your hand, the man is standing beside the river you saw above the dais. The view spreads across the walls around you, showing fields and cities beneath the pillar. Far below, people pour into the streets and turn their faces upwards. You look back towards the hall. His place on the dais is empty, and the cultivators gathered around it are bowing towards the world he has entered.',
            },
            {
              kind: 'text',
              text: 'The recording advances. You stand among scaffolds as workers raise a statue of the departed cultivator over the dais. At its feet, former pupils lay scrolls in open cabinets and fit weapons into racks. Beyond them, the doors open to a waiting crowd. You recognise the guardian beside you as it takes its place at the entrance. The first challenger bows to the statue before approaching it.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'A jade palm drives you against the end of a bench, cracking the stone beneath your shoulder. You scramble back across the boundary as the guardian advances. It halts there, its discs still circling, while you retreat through the arch.',
            },
          ],
        },
      ],
    },
    {
      name: 'Names on the Wall',
      image: graftTender.image,
      mapIconScale: 0.5,
      realm: 'lifeFlourishing',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'You follow the scrape of bronze into a practice court. A construct with pruning shears for hands stands inside a ring of low pillars, stripping dead growth from its arms. Along the wall, images of past challengers repeat their bouts against it. You pause beside a four-armed pupil whose lower hands pin the shears apart while the upper pair strike its chest.',
        },
        {
          kind: 'text',
          text: 'The next record shows a human woman fighting the same opponent. She catches a blow against her weapon, loses her footing, and lands hard beyond the ring. You lean closer as a scaled instructor enters the image. The instructor helps her up, then places a clawed foot beside hers and adjusts the angle. When she repeats the movement, the blow carries past her shoulder.',
        },
        {
          kind: 'text',
          text: "A bronze plate beside the ring lists the trial's victors beneath small portraits. You recognise both pupils among them, the woman several entries below the four-armed cultivator. An empty recess waits at the foot of the plate. You step into the ring, and fresh thorns spread across the construct's arms as it turns its shears towards you.",
        },
        {
          kind: 'combat',
          enemies: [graftTender],
          victory: [
            {
              kind: 'text',
              text: "The construct folds at the knees, its shears scraping the floor. Light fills the recess beneath the victors' plate, leaving a relic for you to collect. Beside it, another record begins. The human pupil you watched takes her place at the edge of the ring, wearing the broad sash of an instructor.",
            },
            ...trialReward,
            {
              kind: 'text',
              text: 'You stay to watch her lesson. A winged pupil keeps catching a wing against the boundary pillars while turning away from the shears. The woman stops the exercise and moves the pupil farther into the ring, then walks through the turn beside them. Behind her, the scaled instructor sits on a bench with a writing board across one knee. You look back along the records, finding the same faces as pupils, victors, and teachers in successive years.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The shears close against your guard and force you towards the pillars. You stumble out of the ring with thorns caught in your sleeves. The construct stops at the boundary and begins stripping the damaged growth from its arms while you pick the barbs free.',
            },
          ],
        },
      ],
    },
    {
      name: 'A Street in the City',
      image: craftingIcon,
      mapIconScale: 0.5,
      realm: 'lifeFlourishing',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: 'You find a workshop with a long viewing panel above its bench. Fragments of a crowded street appear across the jade, brightening whenever a cylinder beneath it rattles in its clamps. For a moment, you can make out a cart piled with baskets outside the panel. Then the image fails, leaving the broken gallery visible beyond the bench.',
        },
        {
          kind: 'text',
          text: 'A drawing beside the cylinder shows the nested copper bands of its regulating collar. You compare it with the fitting in front of you, where a split band spills qi across the clamps. The accompanying exercise asks the student to make a replacement capable of sustaining the recorded view. Below the drawing, a section through the street shows larger reservoirs supplying workshops and dwellings along its length.',
        },
        {
          kind: 'text',
          text: "You lay out the tools from their fitted tray and secure a copper blank in the clamp. Through the flickering panel, a porter repeatedly lifts the same basket from the cart. Each time the image fails, the basket returns to its place. You turn the drawing towards the light and begin cutting the channels that will carry qi between the collar's bands.",
        },
        {
          kind: 'crafting',
          recipe: reservoirCollarTrialRecipe.name,
          basicCraftSkill: 1,
          perfectCraftSkill: 2,
          sublimeCraftSkill: 2,
          forceSublimeCrafting: true,
          useCurrentBackground: true,
          customThreshold: {
            name: 'Trial Standard',
            threshold: 6,
            steps: [
              {
                kind: 'text',
                text: 'You seat the finished collar in the testing cradle and turn it until its channels meet the outlet. The cylinder settles in its clamps. Above you, the porter lifts the basket onto one shoulder and carries it through the workshop door. A reward compartment opens beneath the cradle, and you take the relic before turning back to the view.',
              },
              ...trialReward,
              {
                kind: 'text',
                text: 'You follow the street across the panel. Workers pass finished fittings through the windows of neighbouring workshops, while someone on an upper balcony shakes dust from a quilt over the traffic below. A laden barge draws alongside the street, suspended above a gulf between districts. Porters crowd its gangplank. Beyond its mast, bridges and rows of dwellings climb towards other halls, their balconies hung with washing. In the recording, the broken span outside is whole, crowded with people carrying food, tools, and children towards the inheritance.',
              },
            ],
          },
          perfect: [
            {
              kind: 'text',
              text: 'The view holds long enough for the porter to reach the door, then breaks into strips of light. You release the collar from the cradle before the uneven flow can warp it. A scorch beneath the third band shows where your channel falls short of the drawing.',
            },
          ],
          basic: [
            {
              kind: 'text',
              text: 'The cylinder jolts as you fit the collar into its cradle. Qi escapes between the inner bands, washing the viewing panel white. You shut the outlet and remove your work once the copper has cooled. The misaligned channels have left a dark seam across the fitting.',
            },
          ],
          failed: [
            {
              kind: 'text',
              text: 'The inner band splits beneath your tool. You set it against the drawing and find the break crosses several channels. After loosening the clamp, you lay the ruined collar beside the tray. Above the bench, the porter begins lifting the basket again.',
            },
          ],
        },
      ],
    },
    {
      name: 'Three Windows',
      image: formationIcon,
      mapIconScale: 0.5,
      realm: 'lifeFlourishing',
      condition: '1',
      cooldown: { min: 3, max: 5 },
      persist: 12,
      event: [
        {
          kind: 'text',
          text: "Three stone frames stand at the end of a gallery, each filled with a different stretch of road. You approach a view of steps cut through snow, then watch it slide across a sunlit quay in the neighbouring frame. Small figures overlap where the images meet. Beneath them, a directory lists settlements beside drawings of gateways bearing the inheritance's crest.",
        },
        {
          kind: 'text',
          text: "You trace the channels beneath the directory to three separate viewing glyphs. The instructions describe an exercise in supplying each at its required flow, using recorded arrivals at the inheritance's distant entrances. A break in the stone has scattered the movable nodes across the floor. You gather them beside the sockets, where the surviving markings show the settings for all three views.",
        },
        {
          kind: 'formationPuzzle',
          displayName: 'Three Windows',
          flagPrefix: 'innerHallsThreeWindows',
          layout: `
            # # a3 # # # # # a6 # # # # # a9 # #
            . . . . . # . . . . . # . . . . .
            . . . . . # . . . . . # . . . . .
            . # . # . # . # . # . # . # . # .
            . . . . . # . . . . . # . . . . .
            . . . . . # . . . . . # . . . . .
            # # # # # # # # # # # # # # # # #
            _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _
            _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _
            _ _ _ . . . . . . . . . . . _ _ _
            _ _ _ . . . . . . . . . . . _ _ _
            _ _ _ . . # . . . . . # . . _ _ _
            _ _ _ . . . . . . . . . . . _ _ _
            _ _ _ . . . . . . . . . . . _ _ _
            _ _ _ s6 . . . . . s3 . . . . _ _ _
          `,
          pool: {
            nodes: [
              { nodeId: 'portalEntranceVermillion', count: 1 },
              { nodeId: 'portalExitVermillion', count: 3 },
              { nodeId: 'mergeOpposite', count: 1 },
              { nodeId: 'multiplyForward', count: 3 },
              { nodeId: 'turnLeft', count: 3 },
              { nodeId: 'turnRight', count: 3 },
            ],
            glyphs: [],
          },
          winCondition: [
            { glyph: 'a3', minActivated: 1 },
            { glyph: 'a6', minActivated: 1 },
            { glyph: 'a9', minActivated: 1 },
          ],
          success: [
            {
              kind: 'text',
              text: 'The images separate and hold within their frames. A drawer opens beneath the directory, and you lift out its relic. In the first view, travellers brush snow from their shoulders before entering a gateway. You turn to the second, where a group steps off a boat and follows the quay towards another entrance bearing the same crest.',
            },
            ...trialReward,
            {
              kind: 'text',
              text: "Beyond the third gateway, a road runs through flat fields towards a walled town. You follow a party carrying rolled bedding as they approach, then find them again in a smaller image beneath the directory, emerging into the inheritance's entrance court. The travellers from the snowy steps arrive beside them. The sequence ends and begins again. You compare the settlement names with the rest of the directory, which continues across the wall beneath rows of dark viewing glyphs. These three roads were only a few of the ways its students came here.",
            },
          ],
          failure: [
            {
              kind: 'text',
              text: 'The quay clears for a moment before the snowy steps cut across it. You lift the loose nodes from their sockets as qi spits from the broken channel. The figures dissolve together, leaving the distant entrances hidden behind overlapping strips of light.',
            },
          ],
        },
      ],
    },
  ],
  worldMap: { generation: 'variant' },
};
