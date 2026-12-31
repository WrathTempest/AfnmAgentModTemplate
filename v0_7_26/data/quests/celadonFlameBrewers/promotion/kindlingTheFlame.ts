import { Quest } from '../../../../types';
import { flameKeeper } from '../../../characters/flameKeeper';
import { maoMao } from '../../../characters/maoMao';
import { enchantmentItems } from '../../../items/enchantment/enchantments';
import { celadonFlameBrewersName, shenHendaCityName } from '../../../locations/locationNames';

export const kindlingTheFlame: Quest = {
  name: 'Kindling The Flame',
  description:
    'To join the Celadon Flame Brewers, you must first prove your skill with the alchemical arts.',
  category: 'guild',
  guild: celadonFlameBrewersName,
  steps: [
    {
      kind: 'condition',
      hint: 'Reach 200 Craft Skill (Current {craftskill}).',
      completionCondition: 'craftskill >= 200',
    },
    {
      kind: 'condition',
      hint: 'Equip a crafting flame.',
      completionCondition: 'flame',
    },
    {
      kind: 'event',
      hint: 'Return to the Celadon Flame Brewers to meet the Flame Keeper.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: celadonFlameBrewersName,
          },
          {
            kind: 'text',
            text: 'Mao Mao waves to you as you approach, a warm smile on her face.',
          },
          {
            kind: 'speech',
            character: maoMao.name,
            pose: 'smiling',
            text: `"Nice work! You've got the skills, now you just need to show them off. Come, I'll take you to the Flame Keeper."`,
          },
          {
            kind: 'speech',
            character: maoMao.name,
            pose: 'smiling',
            text: `She leads you through the halls, chattering away to you all the while. "It really is amazing. The living flame, that is. You won't get to see much of it, not without really proving your worth to the Brewers, but it's a sight to behold."`,
          },
          {
            kind: 'speech',
            character: maoMao.name,
            text: `"Once you start taking on commissions, you'll get the tokens you need to get really up close. Then you'll be able to give that little flame of yours a proper boost. Ah, here we are." She stops outside a giant door, the wood blackened and scorched. "The Flame, and the Flame Keeper's, chambers."`,
          },
          {
            kind: 'text',
            text: 'With an uncharacteristic reverence, she pushes open the door and bows. Immediately, a blaze of pale blue-green light spills out from within, alongside the roaring of a fire that sounds like a living thing. You follow her into the room, only to come face to face with a hooded, wizened old figure.',
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            text: `"The recruit, good. Present your flame." He says, his voice like the crackling of a bonfire.`,
          },
          {
            kind: 'text',
            text: 'Carefully, you pull the flame-cage from your spatial ring and present it to the keeper. The old man leans in, squinting at the flame within, before nodding.',
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'examining',
            text: `"Well cared for, and well controlled. Good, you have what it takes. Now, step forward, and accept the blessing of the living flame."`,
          },
          { kind: 'pose', character: flameKeeper.name, pose: 'pointing' },
          {
            kind: 'text',
            text: 'He steps to one side, revealing a small alcove blazing with light. Small slits sit in its walls, revealing the body of a vast conflagration beyond. The celadon flame itself.',
          },
          {
            kind: 'text',
            text: 'As you step into the alcove you sense a presence, an energy, all focused in upon you. For a moment, that is all it does, before an ember of fire suddenly shoots through a slit to alight in your palm.',
          },
          {
            kind: 'dropItem',
            items: enchantmentItems
              .filter(
                (e) =>
                  e.realm === 'qiCondensation' &&
                  e.targetKind === 'flame' &&
                  e.rarity === 'qitouched',
              )
              .map((e) => ({ item: { name: e.name }, amount: '1' })),
            count: '1',
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'smiling',
            text: `"Well, it seems like the flame has approved of you too. In which case, there is little more to be said. Welcome to the Celadon Flame Brewers."`,
          },
          {
            kind: 'advanceGuildRank',
            guild: celadonFlameBrewersName,
          },
          {
            kind: 'speech',
            character: maoMao.name,
            pose: 'smiling',
            text: `"Congratulations!" Mao Mao says as you both leave the chamber. "I haven't heard of someone getting a blessing from the flame on their first visit before. Normally it takes weeks of work and tokens to get that close. You must be something special. I expect great things!"`,
          },
          {
            kind: 'speech',
            character: maoMao.name,
            text: `"Now, I have to run. Pills to make, concoctions to brew. You know how it is. But I'll see you around, and if you ever need anything, just ask."`,
          },
        ],
      },
    },
  ],
  rewards: [],
};
