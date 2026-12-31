import { Realm, realms } from '../types/realm';
import { expectedToxicityPerDigestion } from '../types/stat';

export const getMaxToxicity = (realm: Realm): number => {
  return (
    10 * expectedToxicityPerDigestion +
    (realms.indexOf(realm) - 1) * expectedToxicityPerDigestion * 9
  );
};
