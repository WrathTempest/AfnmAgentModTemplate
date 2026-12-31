import type { Quest } from '../../types/quest';
import type { TriggeredEvent } from '../../types/event';
import { innerHallsName } from '../locations/locationNames';
import { sealExecutioner } from '../monsters/heavenfall/sealExecutioner';
import { attunementMatrix } from '../items/heavenfall/attunementMatrix';
import { replicatingAttunement } from './replicatingAttunement';
import {
  innerHallsTrialsCompleted,
  innerHallsBossUnlocked,
  innerHallsBossDefeated,
} from './questFlags';

export const theEngravingHall: Quest = {
  name: 'The Engraving Hall',
  category: 'side',
  description:
    'A passage has opened into a hall covered in ancient formation work. A powerful guardian stands between you and the treasures within.',
  rewards: [],
  steps: [
    {
      kind: 'event',
      hint: 'Challenge the guardian of the engraving hall in the Inner Halls.',
      completionCondition: innerHallsBossDefeated,
      event: {
        location: innerHallsName,
        steps: [
          {
            kind: 'text',
            text: 'Beyond the entrance, the hall opens around you, far deeper than it appeared from the gallery. Rows of pillars disappear into the gloom above. Fine carvings cover them from floor to ceiling, glimmering as qi passes through the stone. You slow beneath the nearest one. Its lower half has cracked open, yet the light still follows every turn of the broken lines.',
          },
          {
            kind: 'text',
            text: 'At the far end, three relics rest in shallow recesses along the wall. The carvings gather around them so densely that you can barely distinguish the individual strokes. Even from here, you can feel the qi pressing against your skin. You try to follow one of the lines towards the floor, but a heavy scrape brings your attention back to the centre of the hall.',
          },
          {
            kind: 'text',
            text: 'The guardian has turned towards you. Dust spills from its shoulders as it draws a broad cleaver up against its chest, blocking your view of the recesses. You stop between the pillars. Six seals flare across its armour, and the pressure forces you to brace. As the guardian advances, you gather your qi to meet it.',
          },
          {
            kind: 'combat',
            enemies: [sealExecutioner],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat through the doorway with the marks burning against your chest. Behind you, the guardian lowers its cleaver and returns to the recesses. You lean against the outer wall until you can steady your breathing, then begin tending your injuries.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            victory: [
              {
                kind: 'text',
                text: 'The guardian crashes against a pillar, bringing a sheet of carved stone down across its body. You back away from the falling debris with an arm over your face. When the dust thins, light shines through the broken pillar. Beneath its outer carvings, thin jade channels run down into the floor. You crouch beside the rubble and brush the grit away to see where they lead.',
              },
              {
                kind: 'text',
                text: 'The channels converge beneath the treasure recesses. A fallen slab has exposed a bronze frame set deep into the wall, filled with overlapping jade plates. You lean into the opening, feeling the heat against your cheek. Light moves through the plates in a pattern too fine to follow, then divides into three strands. Each rises towards one of the waiting relics.',
              },
              {
                kind: 'text',
                text: 'You lift the nearest relic from its recess. For a moment, the strand clings to its casing, revealing fine lines beneath the surface before it parts. You turn the relic in your hand, then look back at the jade. The same arrangement is there, repeated through the layers of the frame. You set the relic aside and clear more of the fallen stone. Whatever work this formation performed on its treasures, you may be able to recover the part that shaped it.',
              },
              {
                kind: 'text',
                text: 'You copy the surrounding channels before loosening the bronze catches. The frame resists at first, held against the back of the recess by centuries of grit. You work it free a little at a time, supporting the jade as its connections separate. The light above you fades. Once the frame is clear, you lower it onto an unbroken slab and check the plates for cracks before storing it in your ring.  If the matrix can be made to work outside this hall, could you use it to attune equipment of your own? You have seen only a small part of the formation. Before risking the jade, you will need help understanding the rest.',
              },
              { kind: 'addItem', item: { name: attunementMatrix.name }, amount: '1' },
              { kind: 'flag', flag: innerHallsBossDefeated, value: '1', global: true },
              { kind: 'quest', quest: replicatingAttunement.name },
            ],
          },
        ],
      },
    },
  ],
};

export const engravingHallTrigger: TriggeredEvent = {
  name: 'engravingHallOpened',
  screens: ['map'],
  locations: [innerHallsName],
  trigger: `${innerHallsTrialsCompleted} >= 3 && ${innerHallsBossUnlocked} == 0`,
  event: {
    location: innerHallsName,
    steps: [
      {
        kind: 'text',
        text: 'The air shimmers beneath an arch beside you, revealing a stretch of tiled floor where the gallery ended a moment ago. Beyond it, light runs up rows of carved pillars into a high, dark ceiling. You draw closer. Three treasures gleam against the far wall, partly hidden by a bronze guardian standing before them. Its head turns as your shadow crosses the threshold, and you halt beneath the arch.',
      },
      { kind: 'flag', flag: innerHallsBossUnlocked, value: '1', global: true },
      { kind: 'quest', quest: theEngravingHall.name },
    ],
  },
};
