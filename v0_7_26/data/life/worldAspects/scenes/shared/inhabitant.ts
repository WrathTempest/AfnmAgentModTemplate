import type { LifeFormImages } from '../../../../../types/life';
import { lifeforms } from '../../../forms/forms';
import { variation } from './equipment';

/** A caller with a local population can supply its own weighted selection.
 * In a standalone scene use the human forms available in the game registry. */
export function inhabitant(seed: number): LifeFormImages {
  const forms = lifeforms.flatMap((form) => (form.worldImages ? [form.worldImages] : []));
  if (!forms.length) throw Error('No human life form images are registered.');
  const selected = variation(seed, forms);
  return variation(seed ^ 0x824209, [selected.male, selected.female]);
}
