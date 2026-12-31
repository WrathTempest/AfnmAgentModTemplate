import { GiftCharacterInteraction } from '../../../../types/character';
import { feiNaLiName } from '../feiNaLiFlags';

/**
 * Builds a one-time gift request for Fei Na Li. Each unique (item + amount) key can
 * be given once; giving it grants approval. The dialogue is passed in so each gift
 * keeps her voice.
 */
export const createGiftInteraction = (
  item: string,
  amount: number,
  approval: number,
  intro: string,
  accept: string,
  decline: string,
): GiftCharacterInteraction => ({
  condition: '1',
  key: item + amount,
  item,
  amount,
  introSteps: [{ kind: 'speech', character: feiNaLiName, text: intro }],
  acceptSteps: [
    { kind: 'approval', character: feiNaLiName, amount: '' + approval },
    { kind: 'speech', character: feiNaLiName, pose: 'examining', text: accept },
  ],
  declineSteps: [{ kind: 'speech', character: feiNaLiName, text: decline }],
});
