import { techniqueMap } from '../../../data/techniques/techniques';

/** Keep restricted techniques at the ends without removing empty slots. */
export const positionStanceTechniques = (techniques: string[]): string[] => {
  const positioned = [...techniques];
  const openerIndex = positioned.findIndex(
    (name) => techniqueMap[name]?.stanceRestriction === 'opener',
  );
  if (openerIndex > 0) {
    const [opener] = positioned.splice(openerIndex, 1);
    positioned.unshift(opener);
  }

  const finisherIndex = positioned.findIndex(
    (name) => techniqueMap[name]?.stanceRestriction === 'finisher',
  );
  if (finisherIndex >= 0) {
    // Trailing empty slots resolve to Wait and do not count toward the
    // finisher's position, matching combat and the editor's validity check.
    let lastIndex = positioned.length - 1;
    while (lastIndex >= 0 && positioned[lastIndex] === '') lastIndex--;
    if (finisherIndex < lastIndex) {
      const [finisher] = positioned.splice(finisherIndex, 1);
      positioned.splice(lastIndex, 0, finisher);
    }
  }

  return positioned;
};
