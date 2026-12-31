import type { GameEvent, TriggeredEvent } from '../../types/event';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { coreFormationRelicDropTable } from '../items/heavenfall/trialRelics';
import { heavenfallWreckageName } from '../locations/locationNames';

export const heavenfallWreckageEntered = 'heavenfallWreckageEntered';

const heavenfallWreckageEnterEvent: GameEvent = {
  location: heavenfallWreckageName,
  steps: [
    {
      kind: 'text',
      text: 'A broad avenue slopes out of the sand ahead of you, climbing between rows of shattered buildings until it breaks off high overhead. Beyond the break, the rest of the street continues in midair. You follow it with your eyes, past hanging palaces and broken bridges, until prismatic light obscures the ruins above. An entire city has fallen here.',
    },
    {
      kind: 'text',
      text: 'At the foot of the avenue, cultivators have established a sprawling camp. New arrivals descend among the tents, while others gather companions and set off towards the wreckage. You pass a man unloading jade tiles from his pack onto a blanket. Beside him, a woman has laid out a dozen ancient weapons, their blades still bright despite the dirt caked around their hilts. More cultivators crowd around her as she draws a sword from its sheath. Beyond the camp, the avenue climbs towards a breach in the outer wall. You are passing a half-buried building when stone cracks beneath your feet.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'shouting',
      nameOverride: 'Treasure Hunter',
      text: `"Wait! There are channels under the sand!" You turn to see a woman crouching beside an open doorway, brushing grit from a glowing groove. She looks up at you. "Get off the paving!"`,
    },
    {
      kind: 'text',
      text: 'Light spreads beneath your feet before you can step away. A crushing weight settles across your shoulders, forcing you to brace as sand flattens against the avenue. All along it, cultivators stagger beneath the sudden pressure. A flying sword drops out of the air and strikes the paving beside its rider.',
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'weary',
      nameOverride: 'Treasure Hunter',
      text: `The man drops his crowbar and strains against the open door. "Shut it! Help me shut it!"`,
    },
    {
      kind: 'text',
      text: 'The door slams against its frame, but the pressure keeps building. Through the gaps in the buried roof, you see a row of stone figures kneeling under enormous weights. Each carries a tray on its back. Qi runs through the carvings, then bursts from a broken channel and pours out across the avenue towards you.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'pointing',
      nameOverride: 'Treasure Hunter',
      text: `"It reaches all the way up there!" She points past you to a flight of steps, where the glowing channels continue beneath a fallen pillar. Cultivators are scrambling towards the sand on either side. "We are standing in the damned trial!"`,
    },
    {
      kind: 'text',
      text: 'You force a foot forward. The pressure deepens as you move uphill, driving your heel into the stone. Ahead of you, a bronze plate glows at the top of the steps. It bears the same figure standing upright with its tray held out. The pillar has fallen across the steps below it, leaving a narrow gap underneath.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Push through to the bronze plate.',
          children: [
            { kind: 'pose', character: genericFemaleCultivator.name, pose: 'worried' },
            {
              kind: 'text',
              text: 'You climb towards the plate, circulating qi through your legs to keep them moving. At the fallen pillar you have to crouch, then lower yourself onto your hands. The pressure drives grit into your palms as you crawl beneath the stone. Beyond it, you haul yourself up the last step and press your hand against the bronze.',
            },
            {
              kind: 'text',
              text: 'The weight lifts so abruptly that you stumble forwards. Light fills the carved tray beneath your hand, then breaks apart. Across the avenue, a jade box drops from a shattered window and bursts open in the sand. A bronze-bound relic rolls out of it, trailing the same light.',
            },
            { kind: 'pose', character: genericFemaleCultivator.name, pose: 'examining' },
            {
              kind: 'text',
              text: 'You scoop the relic out of the sand and pocket it. Back at the doorway, the treasure hunters are staring up at the bronze plate.',
            },
            {
              kind: 'schoolBiasedDrop',
              table: coreFormationRelicDropTable,
              count: '1',
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'pointing',
              nameOverride: 'Treasure Hunter',
              text: `The woman points back towards the tents. "Take that to the appraisal device in camp. It's free to use, so long as you supply the spirit stones to power it."`,
            },
          ],
        },
        {
          text: 'Get clear of the formation.',
          children: [
            {
              kind: 'text',
              text: 'You turn towards the edge of the avenue, dragging your feet across the paving until you can step onto sand. The weight falls away. Beside you, the woman pulls her companion off the stones by his collar. He sprawls at your feet, coughing dust.',
            },
            { kind: 'pose', character: genericFemaleCultivator.name, pose: 'startled' },
            {
              kind: 'text',
              text: 'Farther up the avenue, another cultivator crawls beneath the fallen pillar and reaches for the bronze plate. The light goes out beneath the stone, and a jade box tumbles from a window across the street. Its lid breaks on impact. The cultivator runs downhill towards the relic lying in the sand.',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      nameOverride: 'Treasure Hunter',
      text: `Brushing herself off, the woman walks up to you. "You alright? That was a close one. The trials are not something to be taken lightly. Even down here they can pack a punch, but I've heard that up there," she gestures at the floating ruins, "they can be <i>much</i> worse."`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'smiling',
      nameOverride: 'Treasure Hunter',
      text: `"Some ancient inheritance, I hear. There's a bounty out for the first person to find its heart, but I wouldn't advise it. Better alive but poorer than rich and dead, I always say!" She smiles and waves to her companion. "Anyway, we should be going. Good luck to you!"`,
    },
    { kind: 'flag', flag: heavenfallWreckageEntered, value: '1', global: true },
  ],
};

export const heavenfallWreckageEnterTrigger: TriggeredEvent = {
  name: 'heavenfallWreckageEnter',
  event: heavenfallWreckageEnterEvent,
  trigger: `${heavenfallWreckageEntered} == 0`,
  screens: ['location'],
  locations: [heavenfallWreckageName],
};
