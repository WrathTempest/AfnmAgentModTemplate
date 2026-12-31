import { GameEvent, TriggeredEvent } from '../../types';
import { firstElderName } from '../characters/firstElder';
import { coreDemonPill } from '../items/breakthrough/coreDemonPill';
import { nineMountainSectName } from '../locations/locationNames';

const postCfBreakthroughEvent: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: `As you leave the cultivation chamber, you find the first elder sat outside, surrounded by cushions, looking out at a group of disciples sparring in a courtyard down the mountain.`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      text: `He raises an arm, not turning, but gesturing towards you. "So, <rlm>Core Formation</rlm> already. Come, sit, it seems I should explain some things to you, given your master seems to have abandoned her duty." He says, before lowering his arm to point to the cushion by his side.`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'serious',
      text: `"You are entering the realms of the soul, and the breakthroughs from here on are far less tangible than the ones you have experienced before. Not that I can give much advice for much longer. I have reached the end of my path, whilst you seem to be just starting on yours."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      text: `"Enough about me, however." The First Elder says, waving a hand. "To progress through <rlm>Core Formation</rlm>, you must compress your core. And to do that, you will need to find intensely powerful sources of qi."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'pointing',
      text: `"Lucky for you, however, the world has constructed <loc>Compression Altars</loc> that condense natural qi into something you can use. You can find one the sect has constructed on Fourth Mountain, and others throughout the land. When meditating upon one, you will be able to face your core and force it to compress, to form the dense power you will need to progress onwards. To use one you'll need a <itm>${coreDemonPill.name}</itm>, but you can get the recipe for that in the sect Recipe Library."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'thoughtful',
      text: `"Each altar is different. The slight qi fluctuations inherent in that particular area will cause your core to fight back in different ways. And the more your core is compressed, the more violent that reaction will be. My advice is, if you struggle, seek out opportunities elsewhere."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'smiling',
      text: `"Good luck, disciple. I'm sure that soon enough, I'll be welcoming you as a fellow Elder."`,
    },
  ],
};

export const postCfBreakthroughTriggeredEvent: TriggeredEvent = {
  event: postCfBreakthroughEvent,
  name: 'postCfBreakthroughEvent',
  trigger: 'realm == coreFormation',
  screens: ['location'],
  locations: [nineMountainSectName],
};
