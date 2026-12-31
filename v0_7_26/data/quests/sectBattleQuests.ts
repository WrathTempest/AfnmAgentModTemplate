import { sectBattleIntroduction } from './sectBattles/yourFirstDeployment';
import { sectBattleLifesavingQuest } from './sectBattles/bringThemHome';
import { sectBattleFinisherQuest } from './sectBattles/theDecisiveMoment';
import type { Quest } from '../../types/quest';
import type { TriggeredEvent } from '../../types/event';
import type { SectMission } from '../../types/location';
import { realms, type Realm } from '../../types/realm';
import type { QuestBattleDefinition } from '../../types/battle';
import { forEachEventStep } from '../../util/forEachEventStep';
import { evalExp } from '../../util/evalExpNoFloor';
import { sectBattleMissionQuests } from './sectBattles/quests';
import { sectBattleRealms } from '../battles/sectBattleMonsters';
import {
  thirdMountainName,
  nineMountainSectName,
  shenHendaSectBranchName,
} from '../locations/locationNames';
import {
  battleInstructionComplete,
  battleLifesavingUnlocked,
  battleFinishersUnlocked,
} from '../../battle/progressionFlags';
import {
  innerMaleSectDiscipleActor,
  outerFemaleSectDiscipleActor,
  outerMaleSectDiscipleActor,
} from '../sect/sectEventDiscipleActors';

export const sectBattleQuests: Quest[] = [
  sectBattleIntroduction,
  sectBattleLifesavingQuest,
  sectBattleFinisherQuest,
];

/** Availability is read from each quest, and the Vault keeps its quarterly rotation. */
export const sectBattleMissionOffers = (
  realm: Realm,
  flags: Record<string, number>,
): SectMission[] => {
  if (
    !flags[battleInstructionComplete] ||
    (flags.sectRank ?? -1) < 1 ||
    realms.indexOf(realm) < realms.indexOf('meridianOpening')
  )
    return [];
  const missionRealm = [...sectBattleRealms]
    .reverse()
    .find((entry) => realms.indexOf(entry) <= realms.indexOf(realm));
  return sectBattleMissionQuests.flatMap((quest) => {
    const offer = quest.missionOffer;
    return offer && offer.realm === missionRealm && evalExp(offer.condition, flags)
      ? [{ ...offer, quest: quest.name }]
      : [];
  });
};

/** Runtime lookup and old event snapshots both read the definitions owned by the quests. */
const questBattles: QuestBattleDefinition[] = [
  ...sectBattleQuests,
  ...sectBattleMissionQuests,
].flatMap((quest) => {
  const definitions: QuestBattleDefinition[] = [];
  for (const objective of quest.steps) {
    if (objective.kind !== 'event') continue;
    forEachEventStep(objective.event.steps, (step) => {
      if (step.kind !== 'battle' || !step.setup) return;
      definitions.push({
        ...step.setup,
        id: step.encounter,
        realm: step.realm,
        realmMode: step.realmMode,
        days: step.timeCostDays ?? 0,
        title: quest.displayName ?? quest.name,
        description: quest.description,
        trial: quest.category !== 'vaultMission',
        rewards: {
          ...step.setup.rewards,
          victory: {
            ...step.setup.rewards?.victory,
            items: step.setup.rewards?.victory?.items ?? [],
            money: quest.rewards.reduce(
              (total, reward) => total + (reward.kind === 'money' ? reward.amount : 0),
              0,
            ),
            favour: quest.rewards.reduce(
              (total, reward) => total + (reward.kind === 'favour' ? reward.amount : 0),
              0,
            ),
          },
        },
      });
    });
  }
  return definitions;
});

export const findQuestBattle = (
  id: string | undefined,
  realm?: Realm,
): QuestBattleDefinition | undefined => {
  const definitions = questBattles.filter((entry) => entry.id === id);
  return (
    definitions.find((entry) => entry.realm === realm) ??
    definitions
      .filter(
        (entry) => !realm || !entry.realm || realms.indexOf(entry.realm) <= realms.indexOf(realm),
      )
      .sort(
        (a, b) => realms.indexOf(b.realm ?? 'mundane') - realms.indexOf(a.realm ?? 'mundane'),
      )[0] ??
    definitions[0]
  );
};

export const sectBattleQuestTriggers: TriggeredEvent[] = [
  {
    name: 'battleIntroductionOffered',
    screens: ['location'],
    locations: [thirdMountainName, nineMountainSectName, shenHendaSectBranchName],
    trigger: `sectRank >= 1 && ${battleInstructionComplete} == 0 && battleIntroductionOffered == 0`,
    event: {
      location: thirdMountainName,
      steps: [
        {
          kind: 'text',
          text: 'As you are walking through the sect, you hear a voice calling for you. Turning, you find a disciple rushing over to you, holding a sealed message in one hand.',
        },
        {
          kind: 'speech',
          character: outerFemaleSectDiscipleActor,
          text: '"Disciple {forename}, please wait! I have a message for you!" She says, passing it over. "You have been summoned, the Curator wishes to speak with you on Third Mountain. Bring that," she says, pointing at the message, "apparently you have further training." And with that, she turns and leaves.',
        },
        {
          kind: 'text',
          text: 'Opening the letter, it simply says that you have new responsibilities to learn leadership. It seems you will have to seek out the Curator to learn more.',
        },
        {
          kind: 'flag',
          flag: 'battleIntroductionOffered',
          value: '1',
          global: true,
        },
        { kind: 'quest', quest: sectBattleIntroduction.name },
      ],
    },
  },
  {
    name: 'battleLifesavingOffered',
    screens: ['location'],
    locations: [thirdMountainName, nineMountainSectName, shenHendaSectBranchName],
    trigger: `sectRank >= 2 && ${battleInstructionComplete} && ${battleLifesavingUnlocked} == 0 && battleLifesavingOffered == 0`,
    event: {
      location: thirdMountainName,
      steps: [
        {
          kind: 'text',
          text: 'A bandaged disciple calls to you from beside the path. Another is leaning on his shoulder, leaving him one hand to wave you over.',
        },
        {
          kind: 'speech',
          character: outerMaleSectDiscipleActor,
          pose: 'worried',
          text: `"Senior {surname}, please! We were hunting with other disciples, but more beasts came while we were fighting. Six of us are still trapped out there. Will you come to the Mission Hall? We need help to bring them back."`,
        },
        {
          kind: 'text',
          text: 'The disciple helps his companion towards the hall, stopping at the steps to ease his arm into a better position beneath the bandaged shoulder.',
        },
        {
          kind: 'flag',
          flag: 'battleLifesavingOffered',
          value: '1',
          global: true,
        },
        { kind: 'quest', quest: sectBattleLifesavingQuest.name },
      ],
    },
  },
  {
    name: 'battleFinishersOffered',
    screens: ['location'],
    locations: [thirdMountainName, nineMountainSectName, shenHendaSectBranchName],
    trigger: `sectRank >= 2 && realm >= pillarCreation && ${battleLifesavingUnlocked} && ${battleFinishersUnlocked} == 0 && battleFinishersOffered == 0`,
    event: {
      location: thirdMountainName,
      steps: [
        {
          kind: 'text',
          text: 'A scout comes hurrying up the path towards you. He stops close enough to speak without raising his voice, still breathing hard from the climb.',
        },
        {
          kind: 'speech',
          character: innerMaleSectDiscipleActor,
          text: '"Senior {surname}, the Curator sent me to find you. Our expedition has been driven out of its camp. We are bringing the wounded back, but beasts keep attacking the carts. He is assembling a relief party. Can you come to the Mission Hall?"',
        },
        {
          kind: 'text',
          text: 'He points you towards the hall, then heads back along the path to report that he has found you.',
        },
        {
          kind: 'flag',
          flag: 'battleFinishersOffered',
          value: '1',
          global: true,
        },
        { kind: 'quest', quest: sectBattleFinisherQuest.name },
      ],
    },
  },
];
