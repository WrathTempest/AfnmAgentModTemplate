import { EventStep, GameEvent, TriggeredEvent } from '../../types/event';
import { hanWeiguangName } from '../characters/roamingSeniors/hanWeiguangShared';
import {
  hanWeiguangLastStoryMonth,
  hanWeiguangStory,
} from '../characters/roamingSeniors/roamingSeniorFlags';
import { genericMan } from '../characters/genericMan';
import { genericWoman } from '../characters/genericWoman';
import {
  crossroadsName,
  gaoyuPlateauName,
  heianForestName,
  jiaoRestStopName,
  lingyuMoorName,
  mountainviewPassName,
  northernRoadName,
  shanluFoothillsName,
  shouPlainsName,
} from '../locations/locationNames';
import { tutorialComplete } from '../quests/questFlags';

const fallingLightLocations = [
  crossroadsName,
  shouPlainsName,
  northernRoadName,
  shanluFoothillsName,
];

const ravineRescueLocations = [
  crossroadsName,
  heianForestName,
  shouPlainsName,
  gaoyuPlateauName,
  mountainviewPassName,
  shanluFoothillsName,
];

const roadsideTableLocations = [
  crossroadsName,
  shouPlainsName,
  jiaoRestStopName,
  northernRoadName,
  shanluFoothillsName,
];

const cartAxleLocations = [
  crossroadsName,
  shouPlainsName,
  lingyuMoorName,
  mountainviewPassName,
  northernRoadName,
  shanluFoothillsName,
];

const cultivatorTollLocations = [
  crossroadsName,
  shouPlainsName,
  gaoyuPlateauName,
  mountainviewPassName,
  northernRoadName,
  shanluFoothillsName,
];

const fallingLight: EventStep[] = [
  {
    kind: 'text',
    text: 'A kiln yard borders the road ahead, enclosed by a low fence blackened with soot. Workers stack split wood beneath a tiled roof while two others drag a handcart clear of the gate. Beyond the fence, a man in a red robe stands among torn furrows and scorched clods of earth.',
  },
  {
    kind: 'text',
    text: 'The ground beneath the handcart flashes white. Heat strikes your face as earth and broken tiles burst across the road. The cart rolls onto its side, and one corner of the kiln roof drops into the yard. Someone beneath it begins shouting.',
  },
  {
    kind: 'speech',
    character: genericMan.name,
    pose: 'shouting',
    nameOverride: 'Kiln Worker',
    text: `One of the workers stumbles out of the dust and points at the broken roof. "Three are still inside!"`,
  },
  {
    kind: 'text',
    text: "A black forelimb as long as the handcart hooks over the rim of a smoking crater. A ridged shell rises behind it, nearly level with the kiln roof. The man in red raises two fingers. His sword leaves its sheath and crosses the field in a streak of white qi, catching the creature's next strike above the furrows. The impact flattens every stalk around the crater while the blade holds its ground in the air.",
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'stern',
    nameOverride: 'Red-Robed Cultivator',
    text: `He turns his raised hand, and the flying sword drives the creature's forelimb against the crater rim. His gaze finds you across the yard. "The roof is going."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Go through the broken doorway.',
        children: [
          {
            kind: 'text',
            text: 'You cross the yard and force your way through the broken door. Smoke fills the kiln house from knee to shoulder. Two workers are crouched beneath a roof beam, holding it above a third who lies face-down among the reeds. You take the beam, and the pair drag their companion through the doorway and follow close behind.',
          },
        ],
      },
      {
        text: 'Raise the fallen corner of the roof.',
        children: [
          {
            kind: 'text',
            text: 'You set both hands beneath the tiled frame and lift. The broken edge rises clear of the yard, trailing reeds and splintered laths. The two workers outside crawl into the gap and pull three soot-covered figures free. The remaining posts split, forcing you to let the roof fall.',
          },
        ],
      },
    ],
  },
  {
    kind: 'text',
    text: 'A blow shakes the yard. Across the furrows, the creature lies on its side with one hooked limb beating a trench into the soil. The man in red closes two fingers. His sword tears free, circles above the creature, and passes through its shell in a line of white light. The shell opens from shoulder to belly. White heat pours from the cut, and the hooked limb falls still.',
  },
  { kind: 'pose', character: hanWeiguangName, pose: 'examining' },
  {
    kind: 'text',
    text: 'The man crosses to the kiln. Two soot-covered workers bend into bows, and he catches the nearer one by the shoulder and draws him upright. He checks the three you pulled free, lifting each chin towards the light and pressing two fingers to each wrist in turn. All three appear fine. The workers watch from the yard as he walks into the crater and kneels beside the split shell.',
  },
  {
    kind: 'text',
    text: 'White qi gathers around his hand as he reaches into the opening. He draws out a red core the size of a clenched fist, its surface bright enough to shine through his fingers, and seals it inside a square iron box.',
  },
  {
    kind: 'speech',
    character: genericMan.name,
    pose: 'startled',
    nameOverride: 'Kiln Worker',
    text: `One of the workers presses a cloth to his forehead. "Senior Han, was that what you came for?"`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'pointing',
    text: `Han seals the iron box. "The core is. Keep the shell."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'smiling',
    text: `Han tucks the box inside his robe and turns to you. "Han Weiguang. Thank you for getting them clear."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"You were hunting it?"`,
        children: [
          {
            kind: 'speech',
            character: hanWeiguangName,
            pose: 'pointing',
            text: `"For the core. Its trail ran under the fields and ended here."`,
          },
        ],
      },
      {
        text: `"What was it?"`,
        children: [
          {
            kind: 'speech',
            character: hanWeiguangName,
            pose: 'examining',
            text: `Han looks down at the split shell. "I don't know. It tore open two kiln beds along the road. I followed the damage here."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'text',
    text: 'Han opens a narrow ledger beside the crater. Its pages hold charcoal drawings of bridge footings, buried walls, and stones exposed by broken roads. He compares one drawing with the earth beneath the beast, then closes the ledger.',
  },
  {
    kind: 'speech',
    character: genericMan.name,
    pose: 'startled',
    nameOverride: 'Kiln Worker',
    text: `The worker with the cloth pressed to his forehead watches him. "Did it uncover anything?"`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'stern',
    text: `"No. Send word if another burrow opens near the road."`,
  },
  {
    kind: 'text',
    text: 'The kiln workers brace the broken roof with timbers from the handcart and carry the injured towards the nearest house. Han steps onto his hovering sword and rises above the crater. He gives you a small bow, then flies over the fields with his red robe snapping behind him. The remaining workers pull the handcart upright and open the road again.',
  },
  { kind: 'flag', flag: hanWeiguangStory, value: '1', global: true },
  { kind: 'flag', flag: hanWeiguangLastStoryMonth, value: 'month', global: true },
  { kind: 'analytics', type: 'progression', eventName: 'hanWeiguangFallingLight' },
];

const ravineRescue: EventStep[] = [
  {
    kind: 'text',
    text: 'A handbell rings below an old bridge. Part of a steep bank has fallen across a drainage channel, leaving a slab of earth and stone as wide as the road hanging over two trapped workers. Their crew crowd the slope with ropes and shovels, stopping where loose stones rain from the overhang. Han hangs above the channel with his sword floating beneath his feet. Threads of white qi spread from its edge through the broken bank, and each widening crack closes when the light reaches it.',
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'pointing',
    text: `Han looks up at you. "The man nearest you cannot feel his hand. The woman is pinned under the timber. Take one. The crew can reach the other."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Climb down beside the injured man.',
        children: [
          {
            kind: 'text',
            text: "You descend the bank and crawl beneath the suspended ledge. Gravel taps against your back as you hook your arms beneath the man's shoulders and drag him towards open ground. His trapped arm comes free with a wet scrape. Behind you, the waiting crew lift the timber frame and pull the woman through the gap.",
          },
        ],
      },
      {
        text: 'Climb down beside the trapped woman.',
        children: [
          {
            kind: 'text',
            text: "You descend beside the timber frame. One crossbar has trapped the woman's sleeve and wrist against the ground. You cut through the cloth and lift the frame until the crew can pull her clear. On the far side of Han's sword, two workers drag the injured man out by his shoulders.",
          },
        ],
      },
    ],
  },
  { kind: 'pose', character: hanWeiguangName, pose: 'stern' },
  {
    kind: 'text',
    text: 'The last worker clears the slope. Han draws the threads of qi back into his sword and rises above the channel on the blade. The whole slab drops beneath him, driving muddy water over both banks and shaking the bridge above. He steps from the hovering sword beside you with dust packed into his hair and eyebrows.',
  },
  {
    kind: 'text',
    text: 'The rescued woman is still gripping the handbell. Her injured leg folds halfway through a bow to Han, and he catches her by the elbow. White qi runs from his fingers around her knee. The purple swelling beneath her torn trousers turns yellow and fades. The other workers watch from the slope with their heads lowered.',
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'smiling',
    text: `Han releases the woman's leg and turns to you. "The kiln workers gave me your name. {forename}."`,
  },
  {
    kind: 'text',
    text: 'The crew carry the injured man up the bank, and you climb behind them. Han comes last, supporting the woman with one arm. At the roadside, the workers tie a strip of red cloth across the bridge approach.',
  },
  {
    kind: 'speech',
    character: genericWoman.name,
    pose: 'pointing',
    nameOverride: 'Road Worker',
    text: `The rescued woman points down through the bridge rails. "The pale blocks are beneath the footing, Senior. The collapse stripped the soil from them."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'stern',
    text: `Han looks at the workers. "Keep the road closed. I can work beneath the bridge." He turns to you. "Thank you."`,
  },
  {
    kind: 'text',
    text: 'Han steps over the parapet. His sword catches beneath his boots and carries him down towards the bridge footing, red robe snapping in the air. The workers at the parapet bow as he passes below them. The strip of red cloth snaps across the approach beside you.',
  },
  { kind: 'flag', flag: hanWeiguangStory, value: '2', global: true },
  { kind: 'flag', flag: hanWeiguangLastStoryMonth, value: 'month', global: true },
  { kind: 'analytics', type: 'progression', eventName: 'hanWeiguangRavineRescue' },
];

const roadsideTable: EventStep[] = [
  {
    kind: 'text',
    text: 'Rain overtakes the road in a solid sheet. The nearest shelter is a food stall with a patched awning, its benches crowded shoulder to shoulder with travellers and dripping coats. Han sits alone at a table beside the brazier, holding a map flat beneath three chipped bowls of dumplings. A thin film of qi covers the paper, turning drops blown through the awning into beads that roll from its edges. The brazier flame lies flat towards the road while the hanging ladles above it remain vertical. Travellers arriving from the rain squeeze onto the packed benches and leave the stool beside him empty.',
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'smiling',
    text: `Han sees you beyond the edge of the awning and lifts his ledger from the empty stool. "Three times now, {forename}. Come out of the rain."`,
  },
  {
    kind: 'text',
    text: "The stallkeeper sets a cup on the empty side of Han's table and pushes the kettle towards you.",
  },
  { kind: 'pose', character: hanWeiguangName, pose: 'examining' },
  {
    kind: 'text',
    text: 'The map is patched from several older sheets. Han has marked bridges, shrines, ferries, and abandoned stretches of road. Fresh black corrections cover faded routes between them.',
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'pointing',
    text: `Han turns the map towards you. "Which of these roads still have their old markers?"`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Point out the old markers you have passed.',
        children: [
          {
            kind: 'text',
            text: 'You turn the map and point out the markers you recognise. Han follows your hand with his brush, adding a broken waystone beside one road and an overgrown shrine beside another. He writes your name beside the additions.',
          },
        ],
      },
      {
        text: `"Why the old markers?"`,
        children: [
          {
            kind: 'speech',
            character: hanWeiguangName,
            pose: 'examining',
            text: `"I am looking for one that vanished from the newer maps. Carters remember roads that sect archives discard."`,
          },
        ],
      },
    ],
  },
  { kind: 'pose', character: hanWeiguangName, pose: 'examining' },
  {
    kind: 'text',
    text: "Han's cup sits untouched by his elbow when he reaches for yours. He drinks once, notices the mistake, and puts your cup down very carefully.",
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'offering',
    text: `"That was yours." He pushes his cup across the table and calls to the stallkeeper for another.`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"How did you learn to survey?"`,
        children: [
          {
            kind: 'speech',
            character: hanWeiguangName,
            text: `"By sinking a cart. I marked a ford by eye, and the first axle vanished into the mud. The driver made sure I learned properly after that."`,
          },
        ],
      },
      {
        text: `"Why do you always wear red?"`,
        children: [
          {
            kind: 'speech',
            character: hanWeiguangName,
            pose: 'examining',
            text: `Han looks down at one sleeve. "A carter gave me the first robe after a beast tore mine apart. People started looking for the man in red when a road was bad, so I kept the colour."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'smiling',
    text: `Han accepts the replacement cup. "The road crews call me Senior Han. You can call me Han."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'offering',
    text: `Han moves the fullest bowl between you. "Have one before they go cold."`,
  },
  {
    kind: 'text',
    text: 'The hard drumming on the awning breaks into separate drops. Han folds the map along its worn creases, sets two coins beside the kettle, and tucks the ledger inside his robe. He raises a hand to you at the edge of the awning and walks towards a narrow track beyond the stall. Travellers spread their coats across the stools he leaves empty.',
  },
  { kind: 'flag', flag: hanWeiguangStory, value: '3', global: true },
  { kind: 'flag', flag: hanWeiguangLastStoryMonth, value: 'month', global: true },
  { kind: 'analytics', type: 'progression', eventName: 'hanWeiguangRoadsideTable' },
];

const cartAxle: EventStep[] = [
  {
    kind: 'text',
    text: 'Raised voices carry from a bend ahead. A passenger cart stands on blocks at the roadside, its rear wheel lying beside boxes and bedding. Han crouches at the exposed axle while the driver points between a split crossbeam and the sagging cart bed.',
  },
  {
    kind: 'speech',
    character: genericMan.name,
    pose: 'pointing',
    nameOverride: 'Cart Driver',
    text: `The driver points to the split. "That will open when the wheel comes off. Hold it closed and I can set the brace."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'pointing',
    text: `Han sees you on the road and stands. "{forename}. I will lift the cart. Would you help him with the beam?"`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Hold the crossbeam closed.',
        children: [
          {
            kind: 'text',
            text: 'You press the split wood together. Han turns one palm upwards, and a sheet of qi gathers beneath the cart bed. The blocks tumble free as the loaded cart rises above your shoulder and hangs level in the air. The driver fits a spare iron strap across the split while Han guides the point of his flying sword through the nail heads, driving each one flush without a hammer.',
          },
        ],
      },
      {
        text: "Find a brace among the driver's tools.",
        children: [
          {
            kind: 'text',
            text: "You sort through the driver's tools and find an iron strap broad enough to cover the split. Behind you, the blocks tumble free as qi gathers beneath the loaded cart and raises it above Han's head. The driver holds the crossbeam closed while you set the strap in place. Han guides the point of his flying sword through the nail heads, driving each one flush without a hammer.",
          },
        ],
      },
    ],
  },
  { kind: 'pose', character: hanWeiguangName, pose: 'examining' },
  {
    kind: 'text',
    text: 'The driver knocks the wheel back onto the hub. Han lowers his hand, and the sheet of qi thins until both wheels settle onto the road without shifting the luggage. The driver tests the repaired beam with his weight, then reaches beneath the box seat and takes out a packet tied in oiled cloth.',
  },
  {
    kind: 'speech',
    character: genericMan.name,
    pose: 'offering',
    nameOverride: 'Cart Driver',
    text: `He gives the packet to Han. "The road crews sent their answers."`,
  },
  {
    kind: 'text',
    text: 'Han opens the packet. Each page names a repaired bridge, cleared ditch, or newly exposed foundation, with rough drawings crowded into the margins. The driver climbs onto the box and guides the cart away while Han reads.',
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'examining',
    text: `"The crews mark anything they uncover beneath a road. I am tracing foundations built from close-fitted pale stone. I'm... looking for something."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    text: `He pauses for a long moment, eyes going distant, then shakes his head. "I'll be on these roads for some time yet. It was good to see you again {forename}. It is rare to meet someone with the drive."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"The drive?"',
        children: [],
      },
    ],
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'stern',
    text: `"To progress. To advance through the realms. Most of the people around," he makes a wide gesture, "they are ruled by fear. Fear of injury or death. That sort of mentality will have you stagnate. You however. I expect you to be my equal before too long."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'smiling',
    text: `He reaches over and claps you on the shoulder. "Just don't be too hasty about it. A firm foundation is essential, if you are to survive."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    text: `"Now, I'd best be on my way. Or this work will never be complete. See you around, {forename}."`,
  },
  {
    kind: 'text',
    text: 'His sword slides from its sheath and steadies beside him, floating in the air. He raises two fingers to you, steps onto the blade, and rises above the road.',
  },
  { kind: 'flag', flag: hanWeiguangStory, value: '4', global: true },
  { kind: 'flag', flag: hanWeiguangLastStoryMonth, value: 'month', global: true },
  { kind: 'analytics', type: 'progression', eventName: 'hanWeiguangCartAxle' },
];

const cultivatorToll: EventStep[] = [
  {
    kind: 'text',
    text: 'Carts stand wheel to wheel across the road ahead. Drivers and passengers kneel between them with their hands pressed into the dirt. A woman in blue robes hangs above the lead cart, a bronze seal turning before her open palm. Each turn sends another pulse through the road, sinking knees and wheel rims deeper into the ground. Han stands between her and the travellers. White qi curves from his sword over the carts, and the people beneath it can still lift their heads.',
  },
  {
    kind: 'speech',
    character: genericWoman.name,
    pose: 'shouting',
    nameOverride: 'Blue-Robed Cultivator',
    text: `"Move, Han Weiguang. Their toll is no concern of yours."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'pointing',
    text: `Han's gaze reaches you at the back of the stranded carts. "{forename}. I need your help. Get them clear and I can lower the shield."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Lead the travellers beyond the last cart.',
        children: [
          {
            kind: 'text',
            text: 'You move along the line, pulling the nearest driver to his feet and sending him towards the rear. Others follow when they see him moving. The white shield narrows above you as each cart empties, keeping the pressure from their backs until the last passenger crosses behind you.',
          },
        ],
      },
      {
        text: 'Clear the animals from the road.',
        children: [
          {
            kind: 'text',
            text: 'You cut the traces from the lead team and pull the animals around the carts. The drivers crawl after you, carrying children and dragging sacks by their cords. The white shield narrows above you as the road empties, keeping the pressure from their backs until the last driver crosses behind you.',
          },
        ],
      },
    ],
  },
  { kind: 'pose', character: hanWeiguangName, pose: 'stern' },
  {
    kind: 'text',
    text: 'Han lowers his hand. The shield contracts around him as the bronze seal swells wide enough to cover the road and drops. His flying sword strikes its centre once. A white line passes through the bronze, and the two halves stop in the air on either side of Han. The woman reaches for them. Han turns two fingers, and the sword meets her throat. Her hand stops open beside the broken seal.',
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'stern',
    text: `"Leave."`,
  },
  {
    kind: 'text',
    text: 'The woman draws the broken halves of the seal to her sleeves and rises into the clouds. Pressure lifts from the road. Travellers push themselves upright among the deep wheel ruts, and several begin to bow towards Han. He points them towards the people still lying beside the carts.',
  },
  {
    kind: 'speech',
    character: genericMan.name,
    pose: 'offering',
    nameOverride: 'Cart Driver',
    text: `A driver pulls an oiled packet from beneath his coat. "The reports are safe, Senior Han."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'pointing',
    text: `Han points towards a passenger still lying between the carts. "Keep them dry. See to him first."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    text: `Han sheathes his sword and comes to you. "{forename}. Are you hurt?"`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Hold out your arm.',
        children: [
          {
            kind: 'text',
            text: 'Han takes your wrist and sends a thread of white qi through your arm. The ache left by the bronze seal loosens beneath its warmth.',
          },
        ],
      },
      {
        text: `"I'm unhurt."`,
        children: [
          {
            kind: 'speech',
            character: hanWeiguangName,
            pose: 'smiling',
            text: `Han looks you over, then nods. "Good."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'examining',
    text: `Han looks towards the oiled packet in the driver's hand. "I've just realised something. Every time I've found a useful lead, you were there."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'smiling',
    text: `He looks back at you. "You may be good luck, {forename}."`,
  },
  {
    kind: 'text',
    text: "Han tears a blank leaf from the back of his ledger. He writes several carters' names, folds the page once, and holds it out to you.",
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'offering',
    text: `"These people can find me wherever I am working. Travel with me when your own work allows it. I want to see if this keeps happening."`,
  },
  {
    kind: 'speech',
    character: hanWeiguangName,
    pose: 'smiling',
    text: `"Find me, if you are free. I'll be around."`,
  },
  {
    kind: 'text',
    text: 'Behind Han, the drivers work the first wheel free of the dirt. He raises one hand to you and returns to the carts.',
  },
  { kind: 'progressRelationship', character: hanWeiguangName },
  { kind: 'flag', flag: hanWeiguangStory, value: '5', global: true },
  { kind: 'flag', flag: hanWeiguangLastStoryMonth, value: 'month', global: true },
  { kind: 'analytics', type: 'progression', eventName: 'hanWeiguangCultivatorToll' },
];

const makeTrigger = (
  name: string,
  stage: number,
  steps: EventStep[],
  locations: string[],
): TriggeredEvent => {
  // The very first event has no prior event to wait for, so the cooldown
  // check only kicks in starting at stage 1 (once a previous event has fired
  // and stamped hanWeiguangLastStoryMonth).
  const cooldownClause = stage === 0
    ? ''
    : ` && month - ${hanWeiguangLastStoryMonth} >= 3`;
  return {
    event: { location: '', steps } satisfies GameEvent,
    name,
    trigger: `${hanWeiguangStory} == ${stage} && ${tutorialComplete} == 1${cooldownClause}`,
    screens: ['location'],
    locations,
    triggerChance: 0.1,
    resetMonths: { min: 1, max: 1 },
    usesCooldown: true,
  };
};

export const hanWeiguangStoryTriggers: TriggeredEvent[] = [
  makeTrigger('hanWeiguangFallingLight', 0, fallingLight, fallingLightLocations),
  makeTrigger('hanWeiguangRavineRescue', 1, ravineRescue, ravineRescueLocations),
  makeTrigger('hanWeiguangRoadsideTable', 2, roadsideTable, roadsideTableLocations),
  makeTrigger('hanWeiguangCartAxle', 3, cartAxle, cartAxleLocations),
  makeTrigger('hanWeiguangCultivatorToll', 4, cultivatorToll, cultivatorTollLocations),
];
