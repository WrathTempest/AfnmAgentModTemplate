import { GameEvent, TriggeredEvent } from '../../types/event';
import { shenHendaLibraryName, shenTianCourtName } from '../locations/locationNames';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { lingzhiScholar } from '../characters/lingzhiScholar';
import { forbiddenKnowledgeQuest } from '../quests/forbiddenKnowledgeQuest';
import { createQuestionAnswerList } from '../../util/createQuestionAnswerList';
import { upperArchivesUnlocked, lingzhiScholarMetFlag } from '../quests/questFlags';

const upperArchivesEnter: GameEvent = {
  location: shenTianCourtName,
  steps: [
    {
      kind: 'location',
      location: shenHendaLibraryName,
    },
    {
      kind: 'flag',
      flag: upperArchivesUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'You enter the Upper City Archives, a vast repository of knowledge that towers over even the grand Lower City Archives. The ceiling stretches so high that clouds have formed near the top, and countless shelves extend in all directions. Rows upon rows of scrolls, books, and jade slips line the walls, organized with meticulous precision.',
    },
    {
      kind: 'text',
      text: 'Unlike the Lower City Archives, the atmosphere here is hushed and reverent. A few scholars move between the shelves, their movements careful and deliberate. You notice that they all wear similar jade pendants around their necks, marking them as authorized researchers.',
    },
    {
      kind: 'text',
      text: 'As you explore the archive, you notice a section at the far end that seems different from the rest. A subtle formation barrier shimmers around a collection of ancient shelves, and several cultivation masters stand guard nearby. Their watchful eyes follow scholars who approach, turning away most who come near.',
    },
    {
      kind: 'text',
      text: "Your footsteps bring you closer and closer to the section, before a sudden shout halts you in your tracks. A scholar, clearly flustered, is being escorted away by the guards. 'My pendant, I just misplaced it!' he protests, but the guards remain unmoved.",
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'stern',
      text: `"No exceptions. The rules are clear. No one enters the Restricted Section without proper authorization. If you try this again, you'll be barred from the archives entirely."`,
    },
    {
      kind: 'text',
      text: 'You watch in silence as the guards forcibly toss the scholar out, before turning their attention back to the entrance. Their eyes are sharp, and you can feel the weight of their scrutiny as they scan the room. Their attitude simply ignites your curiosity. What secrets lie behind that shimmering barrier?',
    },
    {
      kind: 'speech',
      character: lingzhiScholar.name,
      pose: 'startled',
      text: `"Curious about the Forbidden Texts, are you?" A scholarly-looking cultivator appears beside you, almost sending you leaping away in shock. "You aren\'t the first to stand dumbfounded in the middle of the archives, and neither will you be the last. Why, I remember a time when I was just like you, standing here, wondering what lay beyond the barrier."`,
    },
    {
      kind: 'speech',
      character: lingzhiScholar.name,
      pose: 'bowing',
      text: `"But where are my manners. I am Lingzhi, senior archivist. And what could a cultivator such as yourself be looking for in a dusty old place like this?"`,
    },
    {
      kind: 'flag',
      flag: lingzhiScholarMetFlag,
      value: '1',
      global: true,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"I\'m looking for knowledge."',
          children: [
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              pose: 'smiling',
              text: '"Truly a noble pursuit! But the Forbidden Texts are not for the faint of heart. They contain secrets that could change the course of history, for good or for ill."',
            },
          ],
        },
        {
          text: '"I\'m looking for power."',
          children: [
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              pose: 'stern',
              text: '"Power is a double-edged sword. The knowledge within the Forbidden Texts can grant you great strength, but it also comes with great responsibility. Many have turned from the path of cultivation when they learned more than they were prepared for."',
            },
          ],
        },
        {
          text: '"I\'m looking for entertainment."',
          children: [
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              pose: 'smiling',
              text: '"Entertainment? Ha, you are a rare one indeed! Most come seeking power or knowledge. But if you seek entertainment, well, I suppose the Forbidden Texts can be entertaining in their own way. Just be careful not to get lost in the stories."',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: lingzhiScholar.name,
      pose: 'stern',
      text: '"The Forbidden Texts are sealed for good reason. They contain knowledge that the three noble houses have deemed too dangerous or profound for general consumption. Theories about the nature of reality, secret histories, and cultivation insights that could destabilize the established order if widely known."',
    },
    {
      kind: 'speech',
      character: lingzhiScholar.name,
      text: '"Access is typically granted only to those with direct lineage to one of the houses, or scholars who have dedicated decades of service. However," he leans in closer, lowering his voice, "there are... alternative paths for those with unique talents and discretion. And you, it strikes me, are one of those individuals."',
    },
    ...createQuestionAnswerList(
      'Lingzhi',
      [
        {
          question: '"What alternative paths might those be?"',
          answer: [
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              pose: 'thoughtful',
              text: '"I\'ve been researching the connections between the three houses for many years. There are patterns in their histories that suggest they share a common origin, knowledge they\'ve deliberately fragmented and kept separate. I believe these texts contain pieces of that unified understanding."',
            },
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              text: '"I propose an arrangement. I can sponsor your access to the Forbidden Texts, but first, you must help me with a delicate matter that requires someone outside the usual political entanglements of the Court."',
            },
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              pose: 'examining',
              text: '"A document known as \'The Concordance of Three Origins\' was supposedly written by Lu Bu Lin himself, theorizing about the connections between the three cultivation lineages. It was divided into three parts and entrusted to representatives of each house for safekeeping. If you can retrieve copies or information about each section, I can use my position to grant you legitimate access to the Forbidden Texts."',
            },
          ],
        },
        {
          question: '"Why are you telling me this?"',
          answer: [
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              pose: 'smiling',
              text: 'He smiles enigmatically. "Let\'s just say I recognize potential when I see it. The archives have existed for millennia, yet our understanding of the knowledge they contain remains fragmentary at best. Fresh perspectives can be... illuminating."',
            },
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              text: '"Besides, a unique journey through the cultivation world gives new insights that those immersed in the topic often lack. You can simply say that I\'m looking for a fresh set of eyes."',
            },
          ],
        },
        {
          question: '"Aren\'t there penalties for unauthorized access?"',
          answer: [
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              pose: 'stern',
              text: 'His expression darkens momentarily. "Indeed. The punishment for attempting to breach the protections would be... severe. That\'s why I\'m suggesting a legitimate path, albeit an unconventional one."',
            },
            {
              kind: 'speech',
              character: lingzhiScholar.name,
              pose: 'thoughtful',
              text: '"The three houses guard their secrets jealously, but they also understand the value of fresh insights from those who have proven themselves worthy. It\'s a delicate balance of preserving tradition while allowing controlled innovation."',
            },
          ],
        },
      ],
      {
        question: 'Accept the task',
        answer: [
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'smiling',
            text: "\"Excellent! Here's where to begin: House Gian's fragment is supposedly held by a house master named Wei Gian, who resides in the Azure Cloud Pavilion. House Jinshu's portion is protected by Zihan Jinshu at the Forging Grounds. And House Lin's section is rumoured to be in the possession of Li Min Lin, who has recently entered seclusion at the Lin's Celestial Peak Residence.\"",
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'stern',
            text: '"Approach this with utmost caution. Direct questioning will only raise suspicions. Find ways to earn their trust or discover indirect means of accessing the information. And whatever you do, do not reveal my involvement. Some would consider what we\'re doing to be... politically sensitive."',
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            text: '"Return to me when you\'ve made progress with any of the three fragments. Good hunting, cultivator."',
          },
          {
            kind: 'quest',
            quest: forbiddenKnowledgeQuest.name,
          },
        ],
      },
      true,
    ),
  ],
};

export const upperArchivesEnterTrigger: TriggeredEvent = {
  event: upperArchivesEnter,
  name: 'upperArchivesEnterTrigger',
  trigger: '1',
  locations: [shenTianCourtName],
  screens: ['library'],
};
