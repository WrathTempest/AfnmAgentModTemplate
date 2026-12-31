import { EventStep } from '../../../types/event';
import { meiChenmaiName } from '../../characters/characterNames';
import { suspiciousMan } from '../../characters/suspiciousMan';
import { trueFoundation } from '../../destinies/trueFoundation';
import { shenHendaCityStreetName } from '../../locations/locationNames';
import { meiChenmaiStudy } from '../../locations/qiCondensation/meiChenmaiStudy';
import { cloakOfShadows5 } from '../questFlags';

export const meiChenmaiSecondMeetEvent: EventStep[] = [
  {
    kind: 'location',
    location: shenHendaCityStreetName,
  },
  {
    kind: 'text',
    text: 'The same moonless night. The same quiet building south of the auction house. Your knuckles rap against the door three times, the sound echoing like a death knell in the stillness.',
  },
  {
    kind: 'text',
    text: 'The door opens without hesitation this time. The suspicious man studies your face, reading something in your expression that makes him nod gravely.',
  },
  {
    kind: 'speech',
    character: suspiciousMan.name,
    text: '"She\'s been expecting you. Said you\'d have that particular look once you saw the archives." He steps aside. "This way."',
  },
  {
    kind: 'text',
    text: 'You follow him through corridors that seem different somehow, more purposeful. Doors stand slightly ajar, revealing glimpses of maps, correspondence, ledgers filled with flowing script. The scent of ink and plotting hangs thick in the air.',
  },
  {
    kind: 'location',
    location: meiChenmaiStudy.name,
  },
  {
    kind: 'text',
    text: 'Mei Chenmai waits in the same sitting room, but her posture has changed. Where before she seemed relaxed, almost casual in her recruitment pitch, now she sits forward, elbows on knees, fingers steepled. Her eyes burn with focused intensity.',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'smiling',
    text: '"You found what I hoped you would find in those archives." Her voice carries satisfaction, but something darker lurks beneath. "Tell me, how did it feel to discover that everything you struggled to learn was a lie?"',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"Infuriating. They deliberately made cultivation dangerous."',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'stern',
            text: '"Dangerous? That\'s putting it mildly. Murderous is more accurate. Sixty percent breakthrough failure rates, when it could be less than one percent. Millions dead over the millennia from preventable qi deviations."',
          },
        ],
      },
      {
        text: '"Sickening. The scale of this deception..."',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'stern',
            text: '"Over a millennium of systematic suppression. Knowledge that could have elevated our entire civilization, locked away to preserve the power of a few bloodlines."',
          },
        ],
      },
      {
        text: '"I understand why they did it. The stability notes..."',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'smug',
            text: '"Ah, you found those did you? Social stability." Her laugh carries razor edges. "Tell me, is our current system truly stable when spirit beast attacks grow worse each year?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"They do seem to be escalating."`,
                children: [],
              },
              {
                text: `"No, I think they meant a different kind of stability."`,
                children: [
                  {
                    kind: 'speech',
                    character: meiChenmaiName,
                    pose: 'stern',
                    text: `She holds up a hand. "Yes, I know. The stability of the world, of reality itself. That's what they say, isn't it? But look around you. The world is falling apart, not stabilizing. The noble houses cling to a plan that <i>does not work</i> while everything crumbles."`,
                  },
                  {
                    kind: 'speech',
                    character: meiChenmaiName,
                    pose: 'stern',
                    text: `"Their words are meaningless in the face of their lack of results. And all the while only one group profit from the status quo. Themselves."`,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    text: '"The noble houses have constructed their power on a foundation of deliberately crippled knowledge. While they advance rapidly through intact techniques, the rest of us crawl forward with fragments."',
  },
  {
    kind: 'text',
    text: 'She rises, beginning to pace with predatory grace. Each step seems calculated, purposeful. Maps on the walls show cultivation centers, trade routes, population densities. Red marks indicate recent beast attacks.',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'smiling',
    text: '"But I\'ve spent the last few centuries building something. An organization that spans from here to the Azure Coast. Merchants, crafters, scholars, even some minor nobles who\'ve grown disgusted with the system."',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    text: '"We\'ve been collecting the complete texts. Piece by piece, secret by secret. Some purchased at astronomical prices, others... acquired through more creative means."',
  },
  {
    kind: 'text',
    text: "Her fingers trace over a ledger on a side table. You catch a glimpse of the pages within, gold-embossed entries detailing transactions in both spirit stones and favours. Several entries are marked with symbols you don't recognize, but something about them suggests violence.",
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"What\'s your plan?"',
        children: [],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'thoughtful',
    text: '"Controlled distribution. We start with critical safety knowledge, qi deviation prevention, proper foundation building, basic healing arts. Release them gradually through seemingly legitimate channels."',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'smug',
    text: '"The auction houses are perfect for this. Each year, we introduce \'newly discovered ancient texts\' to the market. Price them reasonably enough that independent cultivators can afford them, but high enough to avoid suspicion."',
  },
  {
    kind: 'text',
    text: 'She turns to face you directly, and for a moment something flickers in her expression. Ambition? Hunger? It passes too quickly to be certain.',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    text: '"Within half a century, cultivation knowledge will be democratized. The noble houses will still have advantages, resources, established networks, ancient artifacts, but they won\'t have a monopoly on basic survival."',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"Why were the techniques originally sealed?"',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'stern',
            text: '"You saw those stability assessments. The original sealers feared that rapid advancement would destabilize society. They worried about social collapse if too many reached higher realms too quickly."',
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'thoughtful',
            text: '"Perhaps they had a point once. But that was over a thousand years ago. The world has changed. We face existential threats that require stronger cultivators, not fewer of them."',
          },
          {
            kind: 'text',
            text: "Her tone grows thoughtful, almost philosophical. But there's something rehearsed about it, as if she's had this conversation before and knows exactly which arguments to deploy.",
          },
        ],
      },
      {
        text: '"What about the beast attacks getting worse?"',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'smiling',
            text: '"Exactly. The current system is failing. More people die to spirit beasts each year despite all the noble houses\' power. We need cultivators strong enough to push back the tide."',
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            text: '"The old fears about social instability ring hollow when civilization itself hangs by a thread. Better to risk change than guarantee extinction."',
          },
        ],
      },
      {
        text: `"Won't that cause the stability issues that were written about?"`,
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'thoughtful',
            text: `"Only time will tell. But I believe that a more equitable distribution of knowledge will lead to innovation, adaptation, and resilience. The current system is brittle because it's built on exclusion and fear."`,
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            text: `"You've seen the research. The reports. Those are the work of mere dozens of scholars. Imagine what thousands, even millions of cultivators could achieve if they had access to proper techniques, access to the knowledge to grow."`,
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'smiling',
            text: `"I believe that together, we can overcome the challenges we face. But it requires courage to defy the established order."`,
          },
        ],
      },
    ],
  },
  { kind: 'pose', character: meiChenmaiName, pose: 'offering' },
  {
    kind: 'text',
    text: 'She moves to a cabinet and withdraws a jade slip, its surface inscribed with intricate patterns that seem to shift in the lamplight.',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'offering',
    text: '"This contains the complete Foundation Meridian Arts, the real version, not the butchered public text. Enough to allow any cultivator to control more qi than their wildest dreams. It could be yours." She strokes a finger along its surface, the jade glowing faintly in response.',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'stern',
    text: "\"But now I need to be direct with you. The noble houses won't simply accept this change. They've killed to protect their secrets before. They'll kill again.\"",
  },
  {
    kind: 'text',
    text: 'The temperature in the room seems to drop several degrees. Her pleasant mask slips for just an instant, revealing something harder underneath. Steel wrapped in silk.',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'thoughtful',
    text: '"The Jinshu in particular have been... investigating certain auction house acquisitions."',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"Are you saying I\'m in danger?"',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'stern',
            text: '"We\'re all in danger the moment we choose to act. The question is whether we face that danger fighting for change, or cowering while the world stagnates."',
          },
        ],
      },
      {
        text: '"How deep does your organization go?"',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            text: '"Deep enough to have eyes in most major cities. Deep enough to know when certain noble heirs are asking uncomfortable questions about archive access patterns."',
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'thoughtful',
    text: '"I won\'t lie to you about the stakes. Supporting us means opposing some of the most powerful families in the realm. It means accepting that your comfortable position in the Nine Mountain Sect might become... complicated."',
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'stern',
    text: '"But consider the alternative. Continue accepting a system that kills promising cultivators for the crime of not being born into the right families. Watch our civilization slowly crumble while a few bloodlines hoard the knowledge that could save us all."',
  },
  {
    kind: 'text',
    text: 'She sets the jade slip on the table between you, its carved surface catching the lamplight like trapped starfire.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Take the jade slip. "I\'ll support your cause."',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'smiling',
            text: '"Excellent. I knew you had the wisdom to see the truth behind noble propaganda." Her smile seems genuinely pleased, but her eyes remain calculating. "You\'ll be contacted when we need assistance."',
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            text: '"For now, study that text. Master its techniques. When the time comes to reveal superior cultivation methods to the world, you\'ll be living proof of their effectiveness."',
          },
          {
            kind: 'destiny',
            destiny: trueFoundation.name,
          },
          {
            kind: 'text',
            text: 'As you take the slip, your fingers brush hers. Her skin is surprisingly cold, like touching polished stone. The jade slip pulses with contained knowledge.',
          },
        ],
      },
      {
        text: '"I need to think about this. The consequences..."',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'thoughtful',
            text: '"Prudent. I respect careful consideration over impulsive commitment." She slides the jade slip closer. "Take this regardless. Study its contents. Let the knowledge itself convince you."',
          },
          {
            kind: 'destiny',
            destiny: trueFoundation.name,
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            text: '"When you\'re ready to choose a side in this conflict, and make no mistake, neutrality is becoming impossible, you know how to find us."',
          },
        ],
      },
      {
        text: '"I can\'t support this. The stability risks are too great."',
        children: [
          {
            kind: 'text',
            text: 'Her expression shifts, disappointment replacing warmth. For a moment, something dangerous flickers in her gaze before she controls it.',
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'stern',
            text: '"I see. You\'re content to be complicit in a system that kills thousands through negligence." Her voice remains level, but the temperature seems to drop. "How noble of you to preserve stability built on mass graves."',
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            text: '"Keep the jade slip anyway. When the next wave of beast attacks claims someone you care about - someone who might have survived with proper cultivation knowledge - remember this conversation."',
          },
          {
            kind: 'destiny',
            destiny: trueFoundation.name,
          },
          {
            kind: 'text',
            text: 'She pushes the slip toward you anyway, but her movements are sharp, controlled anger barely contained.',
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'stern',
    text: '"Our conversation tonight never happened, of course. The noble houses have long ears and longer memories."',
  },
  {
    kind: 'text',
    text: "As you rise to leave, you notice details that escaped you before. Security formations glowing faintly in the corners. The way certain floorboards don't creak under footsteps. Maps showing not just cultivation sites, but supply routes, communication networks, and what might be safe houses. And a number of circles, carefully crossed out.",
  },
  {
    kind: 'text',
    text: "Whatever Mei Chenmai is building, it's larger and more sophisticated than she initially revealed. The question remains: is she a liberator fighting for the common good, or something altogether more dangerous?",
  },
  {
    kind: 'location',
    location: shenHendaCityStreetName,
  },
  {
    kind: 'text',
    text: 'The suspicious man escorts you out in silence, but just before the door closes, he speaks quietly.',
  },
  {
    kind: 'flag',
    flag: cloakOfShadows5,
    value: '1',
    global: true,
  },
  {
    kind: 'speech',
    character: suspiciousMan.name,
    pose: 'bowing',
    text: '"Choose your allies carefully, young cultivator. In times like these, the line between saviour and tyrant often blurs beyond recognition. I hope you continue to choose the right side." Then, with a bow, he gently closes the door, leaving you alone in the quiet street.',
  },
];
