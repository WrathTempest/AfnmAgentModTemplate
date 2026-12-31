import background from '../../../assets/screens/mine/vaults/goldwalkerDescent.png';
import goldwalkerLairIcon from '../../../assets/screens/mine/goldwalkerLair.png';
import type { EnemyEntity } from '../../../types/entity';
import type { MineChamber } from '../../../types/mine';
import type { MineVault } from '../../../types/mineConfig';
import { goldwalkerCastellan } from '../../monsters/mine/goldwalkerCastellan';
import { goldwalkerPlatekeeper } from '../../monsters/mine/goldwalkerPlatekeeper';
import { goldwalkerFurnaceGuardian } from '../../monsters/mine/goldwalkerFurnaceGuardian';
import { goldwalkerGateGuardian } from '../../monsters/mine/goldwalkerGateGuardian';

const fightChamber = (
  name: string,
  description: string,
  text: string,
  enemy: EnemyEntity,
): MineChamber => ({
  kind: 'event',
  name,
  description,
  icon: goldwalkerLairIcon,
  rarity: 'incandescent',
  condition: '1',
  event: [
    { kind: 'text', text },
    {
      kind: 'combat',
      enemies: [enemy],
      victory: [
        {
          kind: 'text',
          text:
            enemy === goldwalkerCastellan
              ? 'The castellan falls across the rails. Its chest plates split against the stone, exposing an amber core wrapped in thick veins of gold. You lift the core free with the broken end of a pickaxe and wrap it in cloth before its heat reaches your fingers.'
              : 'The goldwalker collapses into smoke and golden dust. You cover your mouth with your sleeve and step through to examine the passage beyond.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'You retreat through the narrow passage, ducking beneath a pit prop as the goldwalker strikes the rock behind you.',
        },
        { kind: 'exit' },
      ],
    },
  ],
});

export const goldwalkerStronghold: MineVault = {
  id: 'goldwalkerStronghold',
  name: 'Goldwalker Stronghold',
  background,
  entryNode: 'gate',
  entryPaths: {
    left: [{ x: -0.5, y: 1.3 }],
    right: [
      { x: 1.12, y: -0.1 },
      { x: 8.7, y: -0.1 },
    ],
    top: [{ x: 1.12, y: -0.5 }],
    bottom: [
      { x: -0.5, y: 1.3 },
      { x: -0.5, y: 8.7 },
    ],
  },
  spawn: {
    strata: [{ realm: 'meridianOpening', progress: 'Late' }],
    chance: 0.7,
    maxSpawns: 1,
  },
  nodes: [
    {
      id: 'gate',
      x: 1.12,
      y: 1.3,
      chamber: fightChamber(
        'Goldwalker Haulage Entrance',
        'A heavily plated goldwalker blocks the rails into the stronghold.',
        'Your flare lights an ore cart sealed to the rails by a crust of gold. Behind it, a squat goldwalker raises its forearms across its chest. It steps around the cart towards you, its overlapping plates scraping together.',
        goldwalkerPlatekeeper,
      ),
    },
    {
      id: 'northeast',
      x: 6.64,
      y: 2.86,
      chamber: fightChamber(
        'Goldwalker Furnace Gallery',
        'Heat pours from a goldwalker beside the abandoned haulage winch.',
        'You follow the upper rails down to a winch buried in gold. Heat washes over your face as the goldwalker beside it turns towards you. Orange light shines between its chest plates, and smoke rises from the vents above its shoulders.',
        goldwalkerFurnaceGuardian,
      ),
    },
    {
      id: 'innerGate',
      x: 0.97,
      y: 6.34,
      chamber: fightChamber(
        'Goldwalker Sunken Gate',
        'A guardian with barbed forearms bars the trestle to the central excavation.',
        'The timber steps creak beneath your boots as you descend to the sunken workings. A tall goldwalker steps across the entrance to the trestle. It crosses its barbed forearms before you, blocking the gap between the pit props.',
        goldwalkerGateGuardian,
      ),
    },
    {
      id: 'castellan',
      x: 4.18,
      y: 4.54,
      size: 1.6,
      chamber: fightChamber(
        'Goldwalker Castellan Chamber',
        'An immense goldwalker occupies the central excavation, with chains wound around its fists.',
        'You cross the trestle and climb into the central excavation. Chains drag across the rails as the castellan turns, its shoulders scraping gold from the roof. The drums set into its forearms begin to turn, pulling the chains tight around its fists.',
        goldwalkerCastellan,
      ),
    },
  ],
  connections: [
    {
      src: 'gate',
      dst: 'northeast',
      waypoints: [
        { x: 2.3, y: 1.48 },
        { x: 3.8, y: 1.62 },
        { x: 5.2, y: 1.55 },
        { x: 6.2, y: 1.35 },
        { x: 7.0, y: 1.35 },
        { x: 7.5, y: 1.75 },
        { x: 7.55, y: 2.1 },
        { x: 7.2, y: 2.45 },
      ],
    },
    {
      src: 'northeast',
      dst: 'innerGate',
      waypoints: [
        { x: 5.5, y: 2.8 },
        { x: 4.3, y: 2.65 },
        { x: 3.2, y: 2.85 },
        { x: 2.1, y: 3.0 },
        { x: 1.2, y: 3.15 },
        { x: 0.5, y: 3.8 },
        { x: 0.12, y: 4.45 },
        { x: 0.22, y: 4.85 },
        { x: 0.8, y: 5.2 },
        { x: 1.25, y: 5.5 },
        { x: 1.35, y: 5.85 },
      ],
    },
    {
      src: 'innerGate',
      dst: 'castellan',
      waypoints: [
        { x: 1.25, y: 6.6 },
        { x: 2.0, y: 6.72 },
        { x: 3.5, y: 6.8 },
        { x: 4.65, y: 6.85 },
        { x: 5.15, y: 6.6 },
        { x: 5.25, y: 6.2 },
        { x: 5.1, y: 5.75 },
        { x: 4.8, y: 5.2 },
      ],
    },
  ],
};
