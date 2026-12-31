import { Quest } from '../../../types/quest';
import { piLipName } from '../../characters/piLip/piLipFlags';
import { sketchyJinshuNobleThug } from '../../characters/sketchyJinshuNobleThug';
import { azuritePuppetRecipe } from '../../items/recipes/artefact/azuritePuppetRecipe';
import { jinshuThug } from '../../monsters/piLip/jinshuThug';
import { metalAndBloodQuestComplete } from '../questFlags';

export const metalAndBlood: Quest = {
  name: 'Metal and Blood',
  description:
    'Pi Lip has been researching the recovered Azurite Automaton, and may have learned some valuable insights.',
  category: 'side',
  steps: [
    {
      kind: 'wait',
      hint: 'Wait for Pi Lip to finish his research.',
      months: 4,
    },
    {
      kind: 'speakToCharacter',
      character: piLipName,
      hint: 'Speak to Pi Lip to find out what he has discovered.',
      event: [
        {
          kind: 'speech',
          character: piLipName,
          pose: 'shouting',
          text: `"ANCESTORS DAMN IT! WHY WON'T THIS WORK?!"`,
        },
        {
          kind: 'text',
          text: "You follow the sound of Pi Lip's voice to his workshop, where you find him surrounded by a mess of papers and half-finished automata parts. He looks up at you, his eyes bloodshot and ringed with dark bags.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What's wrong?"`,
              children: [
                {
                  kind: 'speech',
                  character: piLipName,
                  pose: 'angry',
                  text: `"It's so frustrating!" He says, slamming a hand onto the pile of scrawled notes in front of him. "It doesn't work, and as far as I can tell, it <i>shouldn't</i> work!"`,
                },
              ],
            },
            {
              text: `"Some issues, I take it?"`,
              children: [
                {
                  kind: 'speech',
                  character: piLipName,
                  pose: 'shouting',
                  text: `"Some issues. SOME ISSUES!? Yeh, I have some issues alright!" He says, slamming a hand onto the pile of scrawled notes in front of him. "It doesn't work, and as far as I can tell, it <i>shouldn't</i> work!"`,
                },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What doesn't work?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'angry',
          text: `"That puppet! Everything I've tried, every qi source, every material, every <i>technique</i> I've used, and it can barely do more than twitch. From what I can tell, it's not even <i>supposed</i> to work! And yet, it attacked us, down in that vault. Damn near killed us too! How!?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Why don't you slow down and explain."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'weary',
          text: `Pi Lip closes his eyes, taking a deep breath. After a moment he releases it, and with it some of the tension leaves his body. "You're right, you're right. I'm sorry. It's just... I've been at this for months, and I'm no closer to understanding it than when I started. This design, it's... it's <i>impossible</i>."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"A normal artefact, you see, works on a surprisingly simple set of rules, split into three main parts. The qi source, the effect array, and the control core."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'serious',
          text: `"The qi source is exactly what it sounds like, the source of the power that gives the artefact its life. That will often be drawn from the cultivator it is bound too, but sometimes can be a seperate source like a spirit core."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"The effect array is what makes the artefact do things with the qi. This can be as simple as 'fly over and hit that thing' or as complex as 'produce a barrier to shield the wielder and their allies from harm'."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"And finally, the control core is what lets the cultivator actually command the artefact to produce its effect. This is most often done through an array inscribed onto a spirit core, given that those were formed within spirit beasts to allow them to control their qi in much the same way."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'offering',
          text: `Pi Lip turns and grabs one of the sheets of paper, covered in diagrams of the puppet, and waves it angrily in the air. "This stupid thing, however, has no control core! How can it be doing anything without a control core!? It doesn't make any sense!"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Maybe it's controlled through some other process?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          text: `"I mean, maybe. But look at this." He waves the piece of paper in your face again. "There's nothing in here that should allow that. No external control whatsoever. If it was being controlled, it certainly wasn't by the cultivator it was-" Suddenly, he freezes.`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `You go to speak, but he stops you with a raised hand. "Wait. Just give me a moment. There's something..." Turning, he begins to scrabble through the papers on his desk, muttering to himself. "It's here somewhere, I know it is..."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"Aha!" He exclaims, yanking a piece of paper from the pile and holding it up to the light. Quickly, he scans it, his eyes darting back and forth across the page. "Yes, yes, yes, yes, yes! That's it! That's it!" Turning to you, he thrusts the paper into your hands. "Look at this! Look at this!"`,
        },
        {
          kind: 'text',
          text: 'The paper is covered in diagrams, much like the others, but this one is different. It shows the puppet, but with a series of lines and arrows stretching out from it to a word on the far side of the page. <i>Te Jinshu</i>.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I... uh... what is this?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          text: `"I was looking at it all wrong! You see, that puppet there, it's not the artefact we encountered. That's a copy of the documented design of the Azurite Emperor's personal automatons, the ones he used to conquer the continent. It doesn't need a control core, as it's a part of Te Jinshu's <i>techniques</i>, not a constructed device."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"I was working under the assumption that the automaton we found was an artefact inspired by that original one in design, but with all the usual modifications added to make it work as an artefact like those we use today. But, what if it predates that? What if it's a <i>copy</i> of the original, not a <i>modification</i> of it?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What would that mean?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"Well, the reason spirit cores were added was to allow a cultivator control over an external artefact, and a lot of work has gone into the arrays that create the level of control needed. But the original wouldn't have needed any of that, as it was controlled by Te Jinshu's soul directly. So if this is a direct copy..."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Then it would need to be directly linked to the soul."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"Exactly! And as far as I know you can't do that to the cultivator themselves, as such a thing would be... well, fatal. But, what if it isn't <i>the</i> soul, but <i>a</i> soul? I mean, souls can form strong bonds, through the act of dual cultivation, and can then be affected by one another over vast distances."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"But that would mean..."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'worried',
          text: `Pi Lip nods. "I fear so. This artefact would have the body and soul of a cultivator within it, one that the controlling cultivator has bonded with on the most intimate of levels. Demonic cultivation, of the highest order."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"The Azurite Empire practised demonic cultivation?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"I mean, this artefact sure suggests as much. Still, I'm going to look into it a little more, to see if I can see any other way it could work. If it really is demonic cultivation, then... well, then all this research is worthless to me." Pi Lip says with a sigh.`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"See you soon, {forename}."`,
        },
      ],
    },
    {
      kind: 'wait',
      hint: 'Wait for Pi Lip to finish some further research.',
      months: 4,
    },
    {
      kind: 'speakToCharacter',
      character: piLipName,
      hint: 'Speak to Pi Lip to find out what he has discovered.',
      event: [
        {
          kind: 'text',
          text: "<i>CRASH</i>. You hear the sound of breaking glass and voices from Pi Lip's workshop, and you rush to see what has happened.",
        },
        {
          kind: 'setMultiCharacter',
          left: [piLipName],
          right: [sketchyJinshuNobleThug.name],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'shouting',
          text: `"Hey, what do you think you're doing! Get out!"`,
        },
        {
          kind: 'speech',
          character: sketchyJinshuNobleThug.name,
          pose: 'angry',
          text: `"You were warned, and you kept digging. Now, you're going to pay the price."`,
        },
        {
          kind: 'text',
          text: 'The sound of metal clashing on metal rings through the air and you round the corner and into the workshop. Pi Lip is stood in its center, surrounded by a group of three cowled figures, each of them surrounded by floating metal weaponry that flash as they strike at one another.',
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'startled',
          text: `Pi Lip's eyes widen as he spots you entering the room. "{forename}! A little help please!"`,
        },
        {
          kind: 'speech',
          character: sketchyJinshuNobleThug.name,
          pose: 'angry',
          text: `The closest of the cowled figures rounds on you, a snarling voice emanating from the darkness beneath his hood. "Another one? Fine, you can die too."`,
        },
        {
          kind: 'clearCharacter',
        },
        {
          kind: 'teamUp',
          character: piLipName,
        },
        {
          kind: 'combat',
          enemies: [jinshuThug, jinshuThug, jinshuThug],
          victory: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `As the last of the attackers falls, Pi Lip turns to you with a smile. "{forename}! Thank you for the timely save. I don't know what I would have done without you."`,
            },
            {
              kind: 'approval',
              character: piLipName,
              amount: '2',
            },
          ],
          defeat: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shouting',
              text: `"{forename}! Noo!" Pi Lip shouts as you fall. As he does, he blazes with light and qi, and a new weapon forms above his head. A blade that explodes out to cut the attackers into ribbons.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'weary',
              text: `Once it is done, Pi Lip sags to his knees, the blade vanishing as quickly as it appeared. "{forename}... Are you okay?"`,
            },
          ],
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Who were they?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"I'm not sure." Pi Lip says, bending down to rifle through the pockets of the former attackers. "They were after my research, I think. They mentioned something about the Azurite Automaton, and how I should have left it alone."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'serious',
          text: `"Damn, nothing on them." He says eventually. "Still, I was obviously onto <i>something</i> if they were willing to kill me over it."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"Anyway! I made some progress on the designs!"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"You haven't turned to demonic cultivation, have you?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'shrugging',
          text: `Pi Lip waves a hand. "No no no. That madness is not worth my time. But despite what once powered it, the designs still had some ingenious ideas. I've adapted them to work with a spirit core, here, take a look."`,
        },
        {
          kind: 'addItem',
          item: {
            name: azuritePuppetRecipe.name,
          },
          amount: '1',
        },
        {
          kind: 'flag',
          flag: metalAndBloodQuestComplete,
          value: '1',
          global: true,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'metalAndBloodComplete',
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"It isn't perfect, but for that I am going to need to dig into the history of the Azurite Empire some more. Surely one of the progenitors, the inventor of artefacts, the creator of the glorious <elem>weapon</elem> arts, couldn't have turned to demonic cultivation... right?"`,
        },
      ],
    },
  ],
  rewards: [],
};
