import type { MineVault } from '../../../types/mineConfig';
import background from '../../../assets/screens/mine/vaults/blackDen.png';
import chamberIcon from '../../../assets/screens/mine/vaults/blackDenChamber.png';
import {
  blackDenHunter,
  blackDenFissure,
  blackDenFeeder,
  blackDenRestorer,
  blackDenRoot,
} from '../../monsters/mine/blackDenPredator';
import { devouringMantle } from '../../techniques/none/shadow/5/devouringMantle';

export const blackDen: MineVault = {
  id: 'blackDen',
  name: 'The Black Den',
  background,
  entryNode: 'hunting',
  entryPaths: {
    left: [{ x: -0.5, y: 1.35 }],
    top: [{ x: 1.9, y: -0.5 }],
    right: [
      { x: 1.9, y: -0.3 },
      { x: 8.7, y: -0.3 },
    ],
    bottom: [
      { x: -0.5, y: 1.35 },
      { x: -0.5, y: 8.7 },
    ],
  },
  spawn: { strata: [{ realm: 'pillarCreation', progress: 'Late' }], chance: 0.12, maxSpawns: 1 },
  nodes: [
    {
      id: 'hunting',
      x: 2.1,
      y: 1.35,
      chamber: {
        kind: 'event',
        name: 'The Hunting Ground',
        description: 'Deep claw marks cross abandoned rails at the mouth of a broad cavern.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Your flare catches a pair of pale tusks curving down from either side of a broad jaw above the broken rails. Behind them, a long black body rises on four thick legs, its back covered in overlapping folds of shadow. It turns towards you, dragging its claws through the stone.',
          },
          {
            kind: 'combat',
            enemies: [blackDenHunter],
            victory: [
              {
                kind: 'text',
                text: 'The last folds tear from its back, exposing a glossy black core between the shoulders. Thin streams of qi circle inside it, drawing the torn shadow back towards the wounds. You reach for it, but the creature twists away and crawls down the passage beyond the rails, scraping one tusk against the wall. You follow the beads of dark fluid it leaves across the stone.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You stumble back across the rails and thrust your flare into the passage behind you. The pale jaws snap shut beyond its light as you retreat.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'fissure',
      x: 6.55,
      y: 2.25,
      chamber: {
        kind: 'event',
        name: 'The Narrow Fissure',
        description: 'Fresh scratches lead between close rock walls streaked with dark fluid.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You squeeze past the scored wall into a wider bend. The same pale jaws rise in front of you again. Strands of darkness pull free of the surrounding cracks and settle across the exposed core, rebuilding the folds you tore away. The creature braces its feet against the walls and lowers its head.',
          },
          {
            kind: 'combat',
            enemies: [blackDenFissure],
            victory: [
              {
                kind: 'text',
                text: 'You break through the rebuilt folds and drive it against the rear wall. Its legs dissolve beneath it, and the black core slips into a split in the floor. Beyond the bend, the passage slopes down towards scattered bones. A wet scraping sound carries up to you from below.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You duck behind the narrow bend as its jaws strike the rock. Chips scatter across your shoulders while you climb back towards the rails.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'feeding',
      x: 2.05,
      y: 3.85,
      chamber: {
        kind: 'event',
        name: 'The Feeding Hollow',
        description: 'Split ribs and gnawed skulls lie across a hollow beneath the fissure.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'Bones crunch beneath your boots as you enter the hollow. Across it, the creature lifts its head from a split ribcage. Darkness gathers along its back, then draws forward between the tusks. Its jaws widen around the swelling mass, and it steps over the bones towards you.',
          },
          {
            kind: 'combat',
            enemies: [blackDenFeeder],
            victory: [
              {
                kind: 'text',
                text: 'Its jaws strike the floor and burst into smoke. You glimpse the black core rolling beneath the scattered ribs before a ribbon of darkness pulls it into the next passage. The trail thickens there, coating the lower walls in the same heavy folds that covered its back.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You scramble up the slope, scattering bones behind you. Its tusk gouges the rock beside your heel as you pull yourself into the fissure.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'inner',
      x: 6.05,
      y: 5.05,
      chamber: {
        kind: 'event',
        name: 'The Inner Den',
        description: 'Thick folds of shadow cling to the walls around a worn resting hollow.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'You hold your flare close as you pass the hanging folds. The creature crouches in a hollow ahead, its split throat open beneath the pale tusks. It draws a strip of shadow from its back into its mouth. The wound closes as it swallows, and it plants its forefeet between you and the deeper passage.',
          },
          {
            kind: 'combat',
            enemies: [blackDenRestorer],
            victory: [
              {
                kind: 'text',
                text: 'You tear the shadow from its throat before the wound can close. Its body collapses into the hollow, leaving the core hanging from a thick black strand. The strand snaps taut and drags it down the passage. You follow it to a broad basin where dozens of these strands emerge from the rock.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You force your way back through the hanging folds, keeping your flare between your face and the snapping jaws. The creature stops at the mouth of the hollow as you retreat.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'root',
      x: 3.85,
      y: 7.05,
      chamber: {
        kind: 'event',
        name: 'The Root Chamber',
        description: 'Black strands converge on a shallow basin at the end of the trail.',
        icon: chamberIcon,
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'text',
            text: 'The glossy core rests in the basin, still attached to the strand you followed. As you approach, the others tighten around it. Four legs press out against the floor, followed by the broad head and its paired tusks. Each mouthful of shadow thickens its shoulders. The strands stretch from the walls to its back as it advances across the basin towards you.',
          },
          {
            kind: 'combat',
            enemies: [blackDenRoot],
            victory: [
              {
                kind: 'text',
                text: 'The creature collapses across the basin. You strike through the exposed core before the strands can draw it away. They fall loose against the rock, and the remaining shadow runs between your boots in thin black streams. A small crystal remains where the core split, its surface turning dark as you lift it.',
              },
              {
                kind: 'text',
                text: "You feed a thread of qi into the crystal. Within it, dark droplets gather into overlapping folds, then draw inward as the creature's mantle did when it swallowed. You work through the pattern with your own qi until the folds hold. The crystal crumbles against your palm as you complete the circulation.",
              },
              { kind: 'unlockTechnique', technique: devouringMantle.name },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat through the entrance as the creature tears a furrow through the basin. The strands pull tight behind it, checking its advance long enough for you to reach the upper passage.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
  ],
  connections: [
    {
      src: 'hunting',
      dst: 'fissure',
      waypoints: [
        { x: 4.4, y: 1.65 },
        { x: 5.4, y: 1.95 },
      ],
    },
    {
      src: 'fissure',
      dst: 'feeding',
      waypoints: [
        { x: 5.8, y: 2.8 },
        { x: 4.2, y: 3.25 },
      ],
    },
    {
      src: 'feeding',
      dst: 'inner',
      waypoints: [
        { x: 3.8, y: 4.15 },
        { x: 4.75, y: 4.65 },
      ],
    },
    {
      src: 'inner',
      dst: 'root',
      waypoints: [
        { x: 5.6, y: 5.8 },
        { x: 5.2, y: 6.4 },
      ],
    },
  ],
};
