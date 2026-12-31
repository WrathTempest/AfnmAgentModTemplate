import { CharacterEncounter } from '../../../../types/character';
import { EnemyEntity } from '../../../../types/entity';
import { Realm, realms } from '../../../../types/realm';
import { settlementNames } from '../../../locations/locationNames';
import {
  automatedCombatantI,
  automatedCombatantII,
  automatedCombatantIII,
  automatedCombatantIV,
  automatedCombatantV,
} from '../../../monsters/piLip/automatedCombatant';
import { piLipAidFlag, piLipName } from '../piLipFlags';
import { doNotDisturbOn } from './goAwayInteractionSteps';

const getAutomatedCombatant = (realm: Realm): EnemyEntity => {
  switch (realm) {
    case 'mundane':
    case 'bodyForging':
      return automatedCombatantI;
    case 'meridianOpening':
      return automatedCombatantII;
    case 'qiCondensation':
      return automatedCombatantIII;
    case 'coreFormation':
      return automatedCombatantIV;
    case 'pillarCreation':
      return automatedCombatantV;
    case 'lifeFlourishing':
    case 'worldShaping':
    case 'innerGenesis':
    case 'soulAscension':
      return automatedCombatantIII;
  }
};

export const createAutomatedCombatantEncounter = (realm: Realm): CharacterEncounter => ({
  id: 'automatedCombatantEncounter',
  condition: `hp > maxhp*0.75 && realm == ${realms.indexOf(realm)} && piLipDoNotDisturb == 0`,
  event: [
    {
      kind: 'text',
      text: `A familiar voice calls out to you as you are walking. You turn to find ${piLipName} heading towards you, smiling and giving you a wave.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      text: `"{forename}, just the person I'm looking for. If you have a minute, I've been working on a new kind of artefact and would love to try it out against someone strong. What do you say? Up for a battle?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Some other time, maybe"`,
          recapMetric: 'piLipRequestsDeclined',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shrugging',
              text: `"That's a shame. Well, I guess I'll see you around."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        doNotDisturbOn(),
        {
          text: `"Bring it on!"`,
          recapMetric: 'piLipRequestsAccepted',
          children: [],
        },
      ],
    },
    {
      kind: 'approval',
      character: piLipName,
      amount: '1',
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Fantastic!" Pi Lip says, a big smile on his face. "Well, here it is."`,
    },
    {
      kind: 'text',
      text: 'He unveils a figure of metal and qi, gently shuddering with barely-suppressed energy. Pi Lip steps up to it, injects a surge of qi into its back, and it judders into motion.',
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Good luck!"`,
    },
    {
      kind: 'combat',
      enemies: [getAutomatedCombatant(realm)],
      victory: [
        {
          kind: 'text',
          text: 'With a final blow, the automaton shudders and collapses into nothing more than a pile of metal scrap. Pi Lip looks down at the heap with a frown, rubbing his chin.',
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"Well. That was a rather disappointing performance. I'll definitely need to work on its staying power." Looking up at you, he flashes a smile. "Thank you for your help though, {forename}. You've given me a lot to think about!"`,
        },
        {
          kind: 'flag',
          flag: piLipAidFlag,
          value: `${piLipAidFlag} + 1`,
          global: true,
        },
        {
          kind: 'speech',
          character: piLipName,
          text: `"Now, I'd best get this cleaned away. See you around!"`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of fury and metal overwhelms you and you fall. Before a final blow can land, however, the metal monster judders to a halt.',
        },
        {
          kind: 'flag',
          flag: piLipAidFlag,
          value: `${piLipAidFlag} + 1`,
          global: true,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"Well, that performed even better than I'd hoped! Thank you for the help, {forename}. With what I've learnt here, I can make it even better."`,
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  cooldown: { min: 4, max: 8 },
  locations: settlementNames,
});
