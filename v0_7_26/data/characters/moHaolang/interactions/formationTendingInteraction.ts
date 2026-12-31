import { CustomCharacterInteractionBlock, EventStep } from '../../../../types';
import { Build } from '@mui/icons-material';
import { formationRepairMonth, moHaolangName, puzzleMonthSelector } from '../moHaolangFlags';
import {
  clockworkForgeRuinsName,
  fallingStarObservatoryName,
  feitengLakeName,
  firstMountainName,
  gateOfSlaughterName,
  gaoyuPlateauName,
  jingdiRiseName,
  shenTianCourtName,
  tombOfLuBuLinName,
  valleyOfHungrySoulsName,
} from '../../../locations/locationNames';
import { formationTendingMission1 } from '../utils/formationPuzzle1';
import { formationTendingMission2 } from '../utils/formationPuzzle2';
import { formationTendingMission3 } from '../utils/formationPuzzle3';
import { formationTendingMission4 } from '../utils/formationPuzzle4';
import { formationTendingMission5 } from '../utils/formationPuzzle5';
import { formationTendingMission6 } from '../utils/formationPuzzle6';
import { formationTendingMission7 } from '../utils/formationPuzzle7';
import { formationTendingMission8 } from '../utils/formationPuzzle8';
import { formationTendingMission9 } from '../utils/formationPuzzle9';
import { formationTendingMission10 } from '../utils/formationPuzzle10';
import { formationTendingMission11 } from '../utils/formationPuzzle11';
import { formationTendingMission12 } from '../utils/formationPuzzle12';

const makeLocationChildren = (
  puzzleNum: string,
  questName: string,
  locationSpeech: string,
): EventStep[] => [
  {
    kind: 'speech',
    character: moHaolangName,
    text: locationSpeech,
  },
  {
    kind: 'flag',
    flag: puzzleMonthSelector,
    value: puzzleNum,
    global: true,
  },
  {
    kind: 'quest',
    quest: questName,
  },
  {
    kind: 'speech',
    character: moHaolangName,
    pose: 'stern',
    text: `"Go and get it done. I await results."`,
  },
];

// Individual formation choices
const fc = {
  1: {
    text: `"${firstMountainName}."`,
    children: makeLocationChildren(
      '1',
      formationTendingMission1.name,
      `"${firstMountainName}. North face, below the patrol routes. Follow the cliff line east."`,
    ),
  },
  2: {
    text: `"${feitengLakeName}."`,
    children: makeLocationChildren(
      '2',
      formationTendingMission2.name,
      `"${feitengLakeName}. The east side of the basin rim."`,
    ),
  },
  3: {
    text: `"${gaoyuPlateauName}."`,
    children: makeLocationChildren(
      '3',
      formationTendingMission3.name,
      `"${gaoyuPlateauName}. Near the cliff edge on the south face."`,
    ),
  },
  4: {
    text: `"${valleyOfHungrySoulsName}."`,
    children: makeLocationChildren(
      '4',
      formationTendingMission4.name,
      `"${valleyOfHungrySoulsName}. East cliff face, mid-height."`,
    ),
  },
  5: {
    text: `"${jingdiRiseName}."`,
    children: makeLocationChildren(
      '5',
      formationTendingMission5.name,
      `"${jingdiRiseName}. The flat summit, centre formation."`,
    ),
  },
  6: {
    text: `"${tombOfLuBuLinName}."`,
    children: makeLocationChildren(
      '6',
      formationTendingMission6.name,
      `"${tombOfLuBuLinName}. Eastern annexe, use the key I gave you."`,
    ),
  },
  7: {
    text: `"${gateOfSlaughterName}."`,
    children: makeLocationChildren(
      '7',
      formationTendingMission7.name,
      `"${gateOfSlaughterName}. Maintenance stair, foundation level."`,
    ),
  },
  8: {
    text: `"The Crucible Ruin."`,
    children: makeLocationChildren(
      '8',
      formationTendingMission8.name,
      `"Shattered Crucible Ruin. North exterior wall, clear of the main entrance."`,
    ),
  },
  9: {
    text: `"${clockworkForgeRuinsName}."`,
    children: makeLocationChildren(
      '9',
      formationTendingMission9.name,
      `"${clockworkForgeRuinsName}. North face stair, sub-level."`,
    ),
  },
  10: {
    text: `"${fallingStarObservatoryName}."`,
    children: makeLocationChildren(
      '10',
      formationTendingMission10.name,
      `"${fallingStarObservatoryName}. Below the main structure, in the original foundations."`,
    ),
  },
  11: {
    text: `"${shenTianCourtName}."`,
    children: makeLocationChildren(
      '11',
      formationTendingMission11.name,
      `"${shenTianCourtName}. Archive sector, west wing corridor."`,
    ),
  },
  12: {
    text: `"Shattered Crucible Ruin."`,
    children: makeLocationChildren(
      '12',
      formationTendingMission12.name,
      `"Shattered Crucible Ruin. The central chamber formation. The outer ring has been recently repaired and is pulling the balance apart."`,
    ),
  },
};

// Monthly groupings: 12 groups of 3, one per calendar month.
// Realm 3 pool (formations 1-6): each formation appears in 6 of the 12 months.
const groupsRealm3: [number, number, number][] = [
  [1, 2, 3], // month 1
  [4, 5, 6], // month 2
  [1, 2, 4], // month 3
  [3, 5, 6], // month 4
  [1, 3, 5], // month 5
  [2, 4, 6], // month 6
  [1, 4, 6], // month 7
  [2, 3, 5], // month 8
  [1, 2, 6], // month 9
  [3, 4, 5], // month 10
  [1, 3, 6], // month 11
  [2, 4, 5], // month 12
];

// Realm 4 pool (formations 1-9): each formation appears in 4 of the 12 months.
const groupsRealm4: [number, number, number][] = [
  [1, 2, 3], // month 1
  [4, 5, 6], // month 2
  [7, 8, 9], // month 3
  [1, 4, 7], // month 4
  [2, 5, 8], // month 5
  [3, 6, 9], // month 6
  [1, 5, 9], // month 7
  [2, 6, 7], // month 8
  [3, 4, 8], // month 9
  [1, 6, 8], // month 10
  [2, 4, 9], // month 11
  [3, 5, 7], // month 12
];

// Realm 5 pool (formations 1-12): each formation appears in 3 of the 12 months.
const groupsRealm5: [number, number, number][] = [
  [1, 5, 9], // month 1
  [2, 6, 10], // month 2
  [3, 7, 11], // month 3
  [4, 8, 12], // month 4
  [1, 6, 11], // month 5
  [2, 7, 12], // month 6
  [3, 8, 9], // month 7
  [4, 5, 10], // month 8
  [1, 7, 10], // month 9
  [2, 8, 11], // month 10
  [3, 5, 12], // month 11
  [4, 6, 9], // month 12
];

// Build a conditional step that picks the right 3 formations based on the current calendar month.
const makeMonthlyConditional = (groups: [number, number, number][]): EventStep => ({
  kind: 'conditional',
  branches: groups.map((group, idx) => {
    const children: EventStep[] = [
      {
        kind: 'choice',
        choices: [fc[group[0]], fc[group[1]], fc[group[2]]],
      },
    ];
    return {
      condition: idx < groups.length - 1 ? `yearMonth == ${idx + 1}` : '1',
      children,
    };
  }),
});

export const moHaolangFormationTendingII: CustomCharacterInteractionBlock = {
  condition: `realm <= 2`,
  name: 'Formation Tending',
  tooltip: 'Mo Haolang has found a formation in need of repairs.',
  icon: Build,
  cooldown: 6,
  interaction: {
    condition: `month >= ${formationRepairMonth}`,
    event: [
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"I have sites that need attention. Which?"`,
      },
      {
        kind: 'choice',
        choices: [fc[1], fc[2], fc[3]],
      },
    ],
  },
};

export const moHaolangFormationTendingIII: CustomCharacterInteractionBlock = {
  condition: `realm == 3`,
  name: 'Formation Tending',
  tooltip: 'Mo Haolang has found a formation in need of repairs.',
  icon: Build,
  cooldown: 6,
  interaction: {
    condition: `month >= ${formationRepairMonth}`,
    event: [
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"I have sites that need attention. Which?"`,
      },
      makeMonthlyConditional(groupsRealm3),
    ],
  },
};

export const moHaolangFormationTendingIV: CustomCharacterInteractionBlock = {
  condition: `realm == 4`,
  name: 'Formation Tending',
  tooltip: 'Mo Haolang has found a formation in need of repairs.',
  icon: Build,
  cooldown: 6,
  interaction: {
    condition: `month >= ${formationRepairMonth}`,
    event: [
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"I have sites that need attention. Which?"`,
      },
      makeMonthlyConditional(groupsRealm4),
    ],
  },
};

export const moHaolangFormationTendingV: CustomCharacterInteractionBlock = {
  condition: `realm >= 5`,
  name: 'Formation Tending',
  tooltip: 'Mo Haolang has found a formation in need of repairs.',
  icon: Build,
  cooldown: 6,
  interaction: {
    condition: `month >= ${formationRepairMonth}`,
    event: [
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"I have sites that need attention. Which?"`,
      },
      makeMonthlyConditional(groupsRealm5),
    ],
  },
};
