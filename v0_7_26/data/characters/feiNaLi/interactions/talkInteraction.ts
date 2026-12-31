import { TalkCharacterInteraction } from '../../../../types/character';
import { feiNaLiCloseFriendsFlag, feiNaLiFriendsFlag, feiNaLiName } from '../feiNaLiFlags';

const talkBase: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: 'You find Fei Na Li at the edge of a market, her head turned toward a tailor haggling with a customer over the price of a hem. A strip of grey cloth moves through her fingers, folded and pulled flat and folded again, while she follows the back-and-forth at the stall.',
    },
    {
      kind: 'speech',
      character: feiNaLiName,
      pose: 'smiling',
      text: `"{forename}. Sit a moment, if you've got one." She tips her head toward the tailor. "I've been listening to that man all morning and I still can't make sense of him. Maybe you can."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's confusing you?"`,
          children: [
            {
              kind: 'speech',
              character: feiNaLiName,
              text: `"He sold the same robe twice just now, at two different prices. Only difference was a maker's mark sewn inside one collar. Four threads, stitched in where they do nothing at all." She holds up her own cloth. "The second buyer paid half again as much for those four threads. Why?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"The mark says the maker stands behind the work."`,
                  children: [
                    {
                      kind: 'speech',
                      character: feiNaLiName,
                      pose: 'thoughtful',
                      text: `She thinks about it. "So the mark's a promise, and people pay for the promise as much as the robe." She almost smiles. "My maker never signed a thing she made. Maybe she should have. Might be worth something now, if she had."`,
                    },
                  ],
                },
                {
                  text: `"People pay for the name, not the cloth."`,
                  children: [
                    {
                      kind: 'speech',
                      character: feiNaLiName,
                      pose: 'thoughtful',
                      text: `"The name." She turns the word over. "I'll earn mine the slow way." She folds the cloth away. "There's more to all this than thread. I'm learning that fast."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: `"Just wanted to see how you're settling in."`,
          children: [
            {
              kind: 'speech',
              character: feiNaLiName,
              pose: 'weary',
              text: `"Slowly. Everything out here runs on some rule, and nobody writes the rules down for a newcomer." She turns her face toward the noise of the crowd. "But I slept out under open sky last week. Felt the night cold turn into morning warmth on my face, and nobody told me to move along while it happened. I've decided I like it out here."`,
            },
          ],
        },
        {
          text: `"Nothing for now."`,
          children: [
            {
              kind: 'speech',
              character: feiNaLiName,
              pose: 'smiling',
              text: `"Then go well, {forename}. Come back when you've got a moment. I learn more from one honest talk than a week of listening to strangers haggle."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
};

const talkFriends: TalkCharacterInteraction = {
  condition: `${feiNaLiFriendsFlag} == 1`,
  event: [
    {
      kind: 'text',
      text: 'Fei Na Li has taken a bench in the shade with the half-sewn robe across her knees, working a needle through the hem in slow, even passes. She sets it down when she hears you come up.',
    },
    {
      kind: 'speech',
      character: feiNaLiName,
      pose: 'smiling',
      text: `"{forename}. Here, sit. I'm almost done with this." She smooths the cloth flat across her knees. "Slow work, but I like it. Stay a while."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Why finish it now?"`,
          children: [
            {
              kind: 'speech',
              character: feiNaLiName,
              pose: 'thoughtful',
              text: `"Because it's been sitting unfinished, and someone should finish it." She runs her thumb along the seam, checking it. "I've worn it half-made for months. Feels like a debt every time I put it on. Once it's done, it's mine instead of something somebody left behind."`,
            },
          ],
        },
        {
          text: `"How's the world treating you?"`,
          children: [
            {
              kind: 'speech',
              character: feiNaLiName,
              pose: 'smiling',
              text: `"Loud. Crowded. Kinder than I expected in some places, harder in others." She sets the robe aside. "But it's mine to walk now, and that makes up for a lot. Some mornings I pick a road for no reason and follow it, just to find where it ends up."`,
            },
          ],
        },
        {
          text: `"Nothing, just checking on you."`,
          children: [
            {
              kind: 'speech',
              character: feiNaLiName,
              text: `She turns toward you a moment, then picks the needle back up. "People do that out here, I've noticed. Check on each other for no reason but the checking." A small nod. "I like it, coming from you."`,
            },
          ],
        },
      ],
    },
  ],
};

const talkCloseFriends: TalkCharacterInteraction = {
  condition: `${feiNaLiCloseFriendsFlag} == 1`,
  event: [
    {
      kind: 'text',
      text: "You find Fei Na Li sitting against a sun-warmed wall, the finished robe folded beside her and her maker's needle resting on her open palm, turning it slowly with one fingertip. She closes her hand around it when she hears you.",
    },
    {
      kind: 'speech',
      character: feiNaLiName,
      pose: 'thoughtful',
      text: `"{forename}. I've been working out how to tell my own story." She weighs the needle in her hand. "Here's where I've landed. I'm done being a dead woman's last work. I'm the first thing I make of myself."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"That sounds like peace."`,
          children: [
            {
              kind: 'speech',
              character: feiNaLiName,
              pose: 'worried',
              text: `"Most days. Some days I still come apart at the edges and have to sit and breathe until my hands feel like mine again." She says it plainly, the needle steady between her fingers. "But I've got people to hold onto on the bad days now. That's been the whole difference. You, mostly. You know that."`,
            },
          ],
        },
        {
          text: `"What do you want to make of yourself?"`,
          children: [
            {
              kind: 'speech',
              character: feiNaLiName,
              text: `"A maker, under my own name." She taps the needle against her knee. "She spent a lifetime making one thing that could live. I'd rather spend mine making things that help people live a bit better. I've got the hands for it, and the years too, if I'm careful with them."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: feiNaLiName,
      pose: 'smiling',
      text: `"Stay a while, if you can. The road's easier with company, and you're the only person alive who knew me from the very first minute." She shifts to make room on the warm stone. "Sit. Tell me where we're headed next."`,
    },
  ],
};

export const feiNaLiTalkInteractions: TalkCharacterInteraction[] = [
  talkBase,
  talkFriends,
  talkCloseFriends,
];
