import { CharacterRelationshipDefinition } from '../../../../types/character';
import { shenHendaCityName } from '../../../locations/locationNames';
import { genericMaleCultivator } from '../../genericMaleCultivator1';
import { feiNaLiFriendsFlag, feiNaLiName } from '../feiNaLiFlags';

export const acquaintance: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 10,
  name: 'Acquaintance',
  tooltip:
    'New to the world and unsure of you, but warming to a familiar face on the road. Talk with her, gift her, and help her to earn her trust.',
  progressionEvent: {
    name: "What She's Worth",
    tooltip:
      'Someone has been asking after Fei Na Li by name, and not as a friend. Find her before they do.',
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'text',
        text: 'You find Fei Na Li in the back room of an inn, sitting across a low table from a man in fine silk robes, a brass-clasped case open on the wood between them. Her hands rest flat on her knees. The man stops mid-sentence when you step in, and she turns her face toward the sound of you.',
      },
      {
        kind: 'setMultiCharacter',
        left: [feiNaLiName],
        right: [genericMaleCultivator.name],
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        text: `"{forename}." Her face holds toward you a moment. "You've walked into the middle of something."`,
      },
      {
        kind: 'speech',
        character: genericMaleCultivator.name,
        pose: 'bowing',
        nameOverride: 'Curio Dealer',
        text: `The man follows her face to you and takes your measure, unhurried. "A friend, I take it. Then you've come at the perfect moment to witness it." He inclines his head. "I deal in rare things, cultivator, and I've never sat across from anything as rare as her. A true life, sewn and woken, the only one of her maker's work that ever held. Three people alive could tell you what she is, and I'm one of them. That's why I'm the one who knows what she's worth."`,
      },
      {
        kind: 'speech',
        character: genericMaleCultivator.name,
        nameOverride: 'Curio Dealer',
        text: `He turns back to Fei Na Li. "Come under my roof. Your own workshop, the finest thread money can buy, my mark on everything you make so no one questions the price. A patron, a purpose, a name with weight behind it." He spreads his hands. "Everything your maker meant to give you and ran out of time for. All of it, at once."`,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'worried',
        text: `Fei Na Li's hands stay flat on her knees. "That's a generous way to put it," she says to the man. Then she turns her face back to you. "He's been at this an hour, {forename}. The worst part is how much of it I want."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"A place someone hands you isn't yours."`,
            children: [
              {
                kind: 'speech',
                character: feiNaLiName,
                pose: 'thoughtful',
                text: `"No. It'd be his." She turns it over. "But it'd be something solid to stand on, and I haven't had that since she died."`,
              },
            ],
          },
          {
            text: `"What does he get out of it?"`,
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'smug',
                nameOverride: 'Curio Dealer',
                text: `"The honour of housing the rarest made thing in the region." He says it smoothly. "And everything she makes, under my mark. Fair trade. Patrons have always worked this way."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: genericMaleCultivator.name,
        pose: 'offering',
        nameOverride: 'Curio Dealer',
        text: `He draws a folded contract from the case and lays it on the table. "It's all here. Generous terms. The piece is housed, kept, and wants for nothing, in exchange for living under my roof and selling only through me." He taps the page. "Sign as her witness, cultivator, and we're done."`,
      },
      {
        kind: 'text',
        text: 'Fei Na Li has gone very still, and one hand lifts slowly off her knee.',
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'thoughtful',
        text: `"The piece." She says the word back to him, flat. "That's what you called me, in among the housed and the kept. A piece. Something to be bought." She turns her face to him. "You nearly had me. You were kind about it right up to the word for what I am."`,
      },
      {
        kind: 'speech',
        character: genericMaleCultivator.name,
        pose: 'stern',
        nameOverride: 'Curio Dealer',
        text: `His smile thins. "It's a legal term, girl. You're a made object. A fine one, but an object. In my house you'd be treasured. On the road, the next buyer takes you by force instead of asking. I'm the kinder door."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Step between them. "She isn't for sale, and you know who you're standing in front of."`,
            children: [
              {
                kind: 'text',
                text: "You let your cultivation fill the room, the weight of your presence pressing down on the small space. The dealer's hand stops on the contract and the colour drains from his face.",
              },
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'worried',
                nameOverride: 'Curio Dealer',
                text: `"I see." He folds the contract back into the case, his hand shaking once. "A misunderstanding. She's plainly spoken for. I'll trouble you no further."`,
              },
            ],
          },
          {
            text: `"Take your contract and leave. Now."`,
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'stern',
                nameOverride: 'Curio Dealer',
                text: `He looks at your face, then at the door. "Of course." The case snaps shut. "A pleasure that came to nothing. Good evening."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'The dealer stands, gives a stiff little bow to the room, and walks out the front of the inn. Fei Na Li sits with her face turned to the empty table where the case had been.',
      },
      {
        kind: 'setCharacter',
        character: feiNaLiName,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'weary',
        text: `"I wanted to say yes." She says it to you plainly. "Not to him. To the ground under it. A workshop, a name on my work, a reason to be here. I'm so tired of not knowing what I'm for."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You decide what you're for. No one hands it to you."`,
            children: [
              {
                kind: 'speech',
                character: feiNaLiName,
                pose: 'smiling',
                text: `"You make it sound easy." She breathes out. "But you're right that it has to be mine, or it's just a nicer cage. He'd have stitched his mark over me and called it a gift."`,
              },
            ],
          },
          {
            text: `"You're a person. He saw an object. That's the whole difference."`,
            children: [
              {
                kind: 'speech',
                character: feiNaLiName,
                pose: 'thoughtful',
                text: `"A person." She tries the word. "He got every fact about me right and that one wrong, and it was the only one that mattered." She nods. "You had it the other way round from the start. I noticed."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'offering',
        text: `She stands and holds out her hand to you, the way she has learned people greet each other. "I've been treating you as a voice I know. Let me treat you as a friend instead. I'm choosing this one myself, no contract, no mark on it. First thing I've ever chosen on my own."`,
      },
      {
        kind: 'progressRelationship',
        character: feiNaLiName,
      },
      {
        kind: 'flag',
        flag: feiNaLiFriendsFlag,
        value: '1',
        global: true,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        text: `"Walk out with me. I've had enough of this room." She gathers her things. "And if our roads ever run together, say so. I'd travel a while with a friend, now that I've got one."`,
      },
    ],
  },
};
