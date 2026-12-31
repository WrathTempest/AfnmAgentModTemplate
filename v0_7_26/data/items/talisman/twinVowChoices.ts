import { ChoiceStep, EventStep } from '../../../types/event';
import { RealTechniqueElement, elementToName, techniqueElements } from '../../../types/element';
import { Realm, realmToTier } from '../../../types/realm';
import { tr } from '../../../util/translation';

export const vowSchools = techniqueElements.filter((school) => school !== 'none');
export const twinVowRealms: Realm[] = [
  'meridianOpening',
  'qiCondensation',
  'coreFormation',
  'pillarCreation',
  'lifeFlourishing',
];

export const getTwinVowName = (
  first: RealTechniqueElement,
  second: RealTechniqueElement,
  realm: Realm,
): string => {
  const schools = vowSchools.filter((school) => school === first || school === second);
  return `Twin Vow of ${elementToName[schools[0]]} and ${elementToName[schools[1]]} (${realmToTier[realm]})`;
};

export const createTwinVowChoice = (
  realm: Realm,
  onChoose: (target: string) => EventStep[],
): ChoiceStep => ({
  kind: 'choice',
  choices: [
    ...vowSchools.map((first) => ({
      text: tr('First school: {school}', {
        school: tr(elementToName[first], undefined, 'element'),
      }),
      children: [
        {
          kind: 'choice',
          choices: [
            ...vowSchools
              .filter((second) => second !== first)
              .map((second) => ({
                text: tr('Second school: {school}', {
                  school: tr(elementToName[second], undefined, 'element'),
                }),
                children: onChoose(getTwinVowName(first, second, realm)),
              })),
            {
              text: 'Leave the rings as they are',
              children: [{ kind: 'exit', preventQuestStepCompletion: true }],
            },
          ],
        } satisfies ChoiceStep,
      ],
    })),
    {
      text: 'Leave the rings as they are',
      children: [{ kind: 'exit', preventQuestStepCompletion: true }],
    },
  ],
});
