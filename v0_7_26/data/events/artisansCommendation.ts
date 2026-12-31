import type { GameEvent, TriggeredEvent } from '../../types/event';
import type { Translatable } from '../../types/translatable';
import { highestQualityOwnedItem } from '../../util/highestQualityOwnedItem';
import { tr } from '../../util/translation';
import { genericOldMan } from '../characters/generic/genericOldMan';
import { genericWoman } from '../characters/generic/genericWoman';
import { itemMap } from '../items/items';
import { goldsmithsTouchstone } from '../items/trophies/goldsmithsTouchstone';
import { shenHendaCityName } from '../locations/locationNames';

const artisansCommendation = (item: Translatable): GameEvent => ({
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: 'You are crossing the market in Shen Henda when someone calls after you. An old man has come out from under his awning. He bows as you turn, one hand shading his eyes.',
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      pose: 'bowing',
      nameOverride: 'Old Artisan',
      text: `"Senior, forgive me. What are you carrying that shines like that? I could see it through the cloth."`,
    },
    {
      kind: 'text',
      text: tr('You draw out your <name>{item}</name>. Light washes over the underside of the awning. Across the street a goldsmith sets down her tongs and comes over for a look. By the time you turn the treasure so the old man can see it properly, half the street is looking over his shoulder.', { item }),
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      pose: 'worried',
      nameOverride: 'Old Artisan',
      text: `"Look at my hands." He holds them out for his neighbours to see. The fine hairs on his wrists are standing up. "I can feel it from here!"`,
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      pose: 'offering',
      nameOverride: 'Goldsmith',
      text: `"Senior, how do you tell how much more a piece can take? I've spoiled good work trying for one more refinement." She takes a black stone streaked with gold from her apron and offers it to you in both hands. "My master gave me this when I opened my shop. It's yours if you'll show me what to look for."`,
    },
    {
      kind: 'choice',
      choices: [{ text: '"Gladly. Bring me a piece you are working on."', children: [] }],
    },
    {
      kind: 'addItem',
      item: { name: goldsmithsTouchstone.name },
      amount: '1',
    },
    {
      kind: 'text',
      text: 'You pocket the touchstone while she fetches a half-finished bracelet. With her fingers against the inside of the band, you pass a thread of qi through the gold and let her follow it to the point where it thins. She finds the same spot on her second try. By then the old man has brought out a piece of his own, and you spend the rest of the afternoon going over the work of everyone who asks.',
    },
  ],
});

export const artisansCommendationTrigger: TriggeredEvent = {
  name: 'artisansCommendation',
  event: artisansCommendation('treasure'),
  prepareEvent: (state) => {
    const name = highestQualityOwnedItem(state)?.name ?? 'treasure';
    return artisansCommendation(itemMap[name]?.displayName ?? name);
  },
  screens: ['location'],
  locations: [shenHendaCityName],
  trigger: 'highestOwnedQuality >= 15',
};
