import { CharacterEncounter } from '../../../../types/character';
import { EnemyEntity } from '../../../../types/entity';
import { Realm } from '../../../../types/realm';
import { settlementNames } from '../../../locations/locationNames';
import {
  escapedAutomatonI,
  escapedAutomatonII,
  escapedAutomatonIII,
  escapedAutomatonIV,
} from '../../../monsters/piLip/escapedAutomaton';
import { piLipAidFlag, piLipName } from '../piLipFlags';

const getAutomaton = (realm: Realm): EnemyEntity => {
  switch (realm) {
    case 'mundane':
    case 'bodyForging':
      return escapedAutomatonI;
    case 'meridianOpening':
      return escapedAutomatonII;
    case 'qiCondensation':
      return escapedAutomatonIII;
    case 'coreFormation':
      return escapedAutomatonIV;
    case 'pillarCreation':
    case 'lifeFlourishing':
    case 'worldShaping':
    case 'innerGenesis':
    case 'soulAscension':
      return escapedAutomatonII;
  }
};

export const createAutomatonEncounter = (realm: Realm): CharacterEncounter => ({
  id: 'automatonEncounter',
  condition: 'hp > maxhp*0.75',
  event: [
    {
      kind: 'text',
      text: 'You are walking through the peaceful afternoon sunlight, when a sudden chorus of shouts and screams draws your attention. Then, from a passage to your side bursts a shambling figure of metal and qi, razor fragments shooting off it in regular intervals and tearing gouges out of the floor.',
    },
    {
      kind: 'text',
      text: 'It turns its featureless orb of a head towards you, and you feel a strange sense of pressure. Then, it springs forward and attacks.',
    },
    {
      kind: 'combat',
      enemies: [getAutomaton(realm)],
      victory: [
        {
          kind: 'text',
          text: 'With a final blow, the automaton shudders and collapses into nothing more than a pile of metal scrap. Moments later, Pi Lip bursts out of the same passage it emerged from, panting.',
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'worried',
          text: `"{forename}, I'm so sorry. I must have made a mistake in the core to have sent it so mad. I hope it didn't hurt you?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I'm fine"`,
              children: [],
            },
            {
              text: `"It stood no chance against me"`,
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
          kind: 'flag',
          flag: piLipAidFlag,
          value: `${piLipAidFlag} + 1`,
          global: true,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"That is a relief. Next time, I'll be more careful with the construction. Thank you for stopping it before it did any major damage!"`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The onslaught of fury and metal overwhelms you, and a final strike to your head sends you down into blackness. When you wake once more, any sign of the creature is gone.',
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
