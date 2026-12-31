import { TalkCharacterInteraction } from '../../../../types/character';
import { jiaohuaLinName } from '../jiaohuaLinFlags';

export const interaction5Late: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You find ${jiaohuaLinName} idly playing with her hair, twirling the golden locks around one finger as she looks off into the distance. As you approach, she turns to you with a warm smile.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `"Good to see you, {forename}. How can I help?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Has Shen Henda reacted to my breakthrough?"`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `Jiaohua Lin opens a lacquered scroll case and passes you two sheets bearing fresh court seals. "The Lin submitted this account. It gives their formation archives credit for your foundation. The Jinshu version names three lots sold through their auction house. Nine Mountains appears in the final sentence of both."`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `She takes the sheets back and aligns their edges. "A brushstroke beside your name will sell manuals, seats, and marriage contracts for the next century. You are quite the influentual name now, you know."`,
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Core Formation realm?"`,
          showCondition: 'realm == 4',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Oh, a perfect breakthrough? Ambitious! You'll want to be careful what altars you tackle. The qi they impart on your core will be multiplied by how many compressions you've completed, so altars that may have been trivial can become overwhelming."`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"And remember, each altar can only be used once. You'll need to find a new one for every compression, so keep exploring."`,
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Pillar Creation realm?"`,
          showCondition: 'realm == 5',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"The main goal of the Pillar Creation realm is to form an indestructible foundation for the realms following. The jade cutters in the Shen Tian Court have a little gimmick that may net you shards if you are lucky. I even hear that the Chenmai auction has had sales in the past of pillar shards."`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"And remember, this is the foundation of your path forward, don't be hasty to breakthrough, as you may limit your peak if you treat this lightly. What a shame it'd be for a helper like yourself to ruin your prospects."`,
            },
          ],
        },
        {
          text: 'Nothing for now',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"See you later then, {forename}."`,
            },
          ],
        },
      ],
    },
  ],
};
