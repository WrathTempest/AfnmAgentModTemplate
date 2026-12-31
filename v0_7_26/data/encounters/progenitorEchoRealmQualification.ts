import { EventStep } from '../../types/event';

type ConditionalBranch = { condition: string; children: EventStep[] };
import { realms } from '../../types/realm';
import { genericOldMan } from '../characters/genericOldMan';
import { tournamentWinsAtRealmFlag } from '../quests/questFlags';

const pillarCreationDialogueBranches: ConditionalBranch[] = [
  {
    condition: 'realm < bodyForging',
    children: [
      {
        kind: 'text',
        text: 'The old man has not moved from the offering stand. The bowl tilts in his grip, and a slow trickle of sesame seeds spills over the rim and patters onto the floor at his feet. He does not seem to notice.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'worried',
        text: `His eyes travel from your face to your chest and back. "Your meridians." He swallows. "Your meridians are still sealed."`,
      },
      {
        kind: 'text',
        text: "He sets the bowl down on the bench and walks a slow circle around you. His hand lifts, hovers a finger's width from your shoulder, your arm, your back, never quite landing. When he comes back around to your front he lets the hand drop.",
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"I have kept this shrine's ledger. Every name in it has a rank written beside it. Qi Condensation. Core Formation. Pillar Creation." He shakes his head slowly. "No mortal has ever climbed onto that platform. None has ever asked. The trial is set for Pillar Creation."`,
      },
      {
        kind: 'text',
        text: "Behind him, two younger attendants have stopped slotting spirit stones into the next chamber's array. One is holding a stone half-pressed into its slot. The other has set hers aside entirely and is watching you with both hands flat on the table.",
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'bowing',
        text: `He bows from the hip, slow and very deep. When he straightens he does not let his eyes leave your face. "I will write the entry tonight. Before I sleep the steward will have it copied for the inner archives of the Court. By morning the senior caretakers there will have read it. Within the week the disciples who passed through this hall today will be carrying your name back to their sects. Before the month is out it will be spoken in every senior hall in this city."`,
      },
    ],
  },
  {
    condition: 'realm < meridianOpening',
    children: [
      {
        kind: 'text',
        text: 'The old man is standing at the edge of the offering bench with the bowl in both hands. He sees you, and his grip tightens on the wood until his knuckles go pale.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"Body Forging." He says it once, then again, more quietly. "Body Forging."`,
      },
      {
        kind: 'text',
        text: 'He places the bowl on the bench the way one sets down something fragile. A younger attendant steps forward as though to help him to a stool. He waves her off without looking at her. She stays where she is, watching you over his shoulder.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'stern',
        text: `"The trial is set for Pillar Creation. The shrine summons the progenitor's echo down to that realm so a mortal cultivator can face them at all. Lower than that, the formation cannot bring them. They commune at the realm the array has fixed them to, and they turn from anyone whose foundation cannot meet them there." He looks up at the lanterns, still fading. "Four realms below, and the echo communed with you to the end."`,
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'bowing',
        text: `He bows, both hands pressed flat over his chest. "I have never written an entry like this one. The Court keeps a separate volume for cases that have not happened before, and the steward who takes pages to its inner archive leaves at noon. Yours will be in it before the bell. By the time the noble houses sit at their next council, your name will already be on the page in front of them."`,
      },
    ],
  },
  {
    condition: 'realm < qiCondensation',
    children: [
      {
        kind: 'text',
        text: 'The old man leaves the offering stand and crosses to meet you halfway across the outer hall. The other attendants on duty have paused their work to look. One of the younger ones whispers to the woman beside her, and the woman shushes her without taking her eyes off you.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'bowing',
        text: `He stops a respectful pace short and folds his hands in front of him. "Meridian Opening. Pilgrims at your stage of cultivation pray here from the outer hall. They make their offering, they touch their forehead to the threshold stone, they go home. They are not admitted to the chamber, because there is nothing in the chamber for them yet."`,
      },
      {
        kind: 'text',
        text: 'He turns slightly to look back at the platform where the array is still settling, then back to you.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"Three realms below the trial, and the progenitor's echo communed with you to the end of it. The roadside merchants outside the shrine keep their ears on what happens in this hall. By morning your name will be passing between the senior traders along the avenue. Before the week is out every sect with disciples in the city will be asking after you, and the noble houses on the upper city will be clamouring to receive you at their gates."`,
      },
    ],
  },
  {
    condition: 'realm < coreFormation',
    children: [
      {
        kind: 'text',
        text: 'The old man crosses the outer hall to meet you, faster than he moved when he led you in. He stops a pace short, takes you in with a long look from your boots up to your face, and bows.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"Qi Condensation, against a trial set for Pillar Creation." He straightens slowly. "Two realms below the trial. We do admit cultivators at your stage to the platform, but never alone. They spend a season getting ready. They study the progenitor's recorded forms in the outer archive. They bring their master to sit at the bench beside this one and watch the array for them."`,
      },
      {
        kind: 'text',
        text: 'He turns and gestures at the empty bench along the side wall. A cushion still rests on it from some earlier preparation, the impression of a body pressed into the silk.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'bowing',
        text: `"You walked into the shrine this morning. You paid the entry. You stepped onto the platform alone, and you stood the trial through to its end." He bows again, briefly. "The auction houses post listeners on this road for exactly this. Your name will be in the upper city before the lanterns are lit again tonight. The senior caretakers in the inner archive will have it by the time the gates close."`,
      },
    ],
  },
  {
    condition: '1',
    children: [
      {
        kind: 'text',
        text: 'The old man is waiting at the foot of the platform with the offering bowl still cradled in one hand. He inclines his head as you reach him.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"Core Formation. One realm below the trial." He sets the bowl down on the bench. "It happens. Not often, but the shrine has seen it before. The caretakers before me decided a victory like this should be written down separately, so it does not get lost among the names of the seniors who came up at their proper realm."`,
      },
      {
        kind: 'text',
        text: 'He bends to the lower shelf of the offering stand and draws out a thinner volume, bound in faded red silk. He runs his thumb along the spine before opening it across his forearm.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'stern',
        text: `"Names in this book travel further than names in the main ledger. The senior merchants check it. The auction houses keep copies. The herb halls do the same. The list is shorter and the people who read it pay attention." He closes the book. "Yours goes in tonight."`,
      },
    ],
  },
];

const lifeFlourishingDialogueBranches: ConditionalBranch[] = [
  {
    condition: 'realm < bodyForging',
    children: [
      {
        kind: 'text',
        text: 'The old man stands in the middle of the outer hall with the offering bowl hanging from one hand. When he sees you the bowl slips from his fingers and cracks against the stones, scattering sesame seeds in a wide fan around his feet. He stays where he is, staring at you across the spilled offering.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'worried',
        text: `"The echo was driven down to Life Flourishing." His voice cracks on the realm's name. "And your meridians are sealed. You are mortal."`,
      },
      {
        kind: 'text',
        text: 'He walks to you through the scattered seeds, and when he reaches you he lowers himself to his knees on the stone floor. The two attendants at the spirit stone table kneel behind him, and one by one every pilgrim in the hall follows, until you stand alone above a sea of bowed heads.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"Six realms. The echo stood six realms above you, and it communed with you to the end." He presses his forehead to the floor, holds it there, then rises. "I will write the entry tonight, exactly as the array recorded it. The Court will send caretakers to check the record before they accept the page. Once they have checked it, every senior hall on the continent will hear your name."`,
      },
    ],
  },
  {
    condition: 'realm < meridianOpening',
    children: [
      {
        kind: 'text',
        text: 'The old man meets you three steps from the platform, close enough that you can see his hands trembling where they grip each other inside his sleeves.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'stern',
        text: `"Body Forging, against the echo driven down to Life Flourishing." He breathes out through his teeth. "Five realms. I have read every volume of this shrine's ledger back to its founding, and the widest gap written in any of them is four."`,
      },
      {
        kind: 'text',
        text: 'He turns to the nearest attendant and sends her running for the steward with a flick of his hand, then turns back to you and bows so low his beard brushes his knees.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'examining',
        text: `"The volume for cases without precedent gains a page tonight. The steward will carry a copy to the inner archive before dawn. By the time the noble houses sit at their next council, your name will be on the page in front of them."`,
      },
    ],
  },
  {
    condition: 'realm < qiCondensation',
    children: [
      {
        kind: 'text',
        text: 'The old man crosses the hall at a pace that scatters the younger attendants from his path, seizes your hands in both of his, holds them for a breath, then lets go and steps back.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'bowing',
        text: `"Forgive me. Meridian Opening, and you stood the echo at Life Flourishing to the end." He shakes his head slowly. "Four realms below it. That gap appears once in this shrine's ledger, set generations ago against the trial at Pillar Creation, and the seniors still argue over whether the entry is true. You have matched it, a realm higher."`,
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'bowing',
        text: `He bows with both hands pressed over his chest. "The merchants' listeners will carry your name up the avenue within the hour. The sects with disciples in the city will be asking after you within the week, and the noble houses will send their invitations after them."`,
      },
    ],
  },
  {
    condition: 'realm < coreFormation',
    children: [
      {
        kind: 'text',
        text: 'The old man waits for you at the foot of the platform steps with two attendants beside him, and all three bow together as you come down.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"Qi Condensation, against the echo at Life Flourishing. Three realms." He straightens from the bow. "Cultivators at your stage spend a season preparing to face the trial at Pillar Creation, with their master watching the array beside them. You stood it at Life Flourishing, alone, on the day you walked in."`,
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'stern',
        text: `"The auction houses post listeners on this road for exactly this. Your name will be in the upper city before the lanterns are lit again tonight, and in the inner archive of the Court before the gates close."`,
      },
    ],
  },
  {
    condition: 'realm < pillarCreation',
    children: [
      {
        kind: 'text',
        text: 'The old man inclines his head as you reach him, then looks past you at the platform, where the last of the array light is still draining out of the channel grooves.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"Core Formation, against the echo at Life Flourishing. Two realms below it." He bends to the lower shelf of the offering stand and draws out the thin volume bound in faded red silk. "This is the book for victories won from below. The senior merchants check it, the auction houses keep copies, and the herb halls do the same. Yours goes in tonight."`,
      },
    ],
  },
  {
    condition: '1',
    children: [
      {
        kind: 'text',
        text: 'The old man is waiting at the foot of the platform with the offering bowl set aside on the bench, and he bows deeply as you step down.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        text: `"Pillar Creation, one realm below the echo. The seniors who make that challenge arrive with healers and formation masters in tow, and most of them leave on stretchers. You came up the steps alone." He lifts the red silk volume from the shelf and opens it across his forearm. "Names in this book travel further than names in the main ledger. The senior merchants check it, and the auction houses keep copies. Yours goes in tonight."`,
      },
    ],
  },
];

const pillarCreationGrantSteps = (flagResetSteps: EventStep[]): EventStep[] => [
  {
    kind: 'text',
    text: 'Before he turns back to the bench, the old man stops himself. He looks at you for a long moment, then sets the bowl down with both hands and folds his hands in front of him.',
  },
  {
    kind: 'speech',
    character: genericOldMan.name,
    text: `"Three echoes have communed with you across three years. You stood against every one of them from below the realm the trial was set for." He lets the breath out of him. "There is a passage in the shrine's standing orders I have never had cause to read aloud. The Court wrote it down generations ago."`,
  },
  {
    kind: 'text',
    text: 'He straightens his shoulders. The two attendants nearest him have stopped what they were doing. One of them sets down the spirit stone she was holding.',
  },
  {
    kind: 'speech',
    character: genericOldMan.name,
    pose: 'bowing',
    text: `"From this evening forward, the senior merchants will treat you as one of their own. The auction houses will admit you to the inner halls. The herb registries will list you in their senior ledger. You will not have to argue your way past any of them again, and you will not have to ask twice for anything they sell." He bows lower than he has bowed yet, and holds it. "Word left this shrine with the lanterns. By the morning bell it will be in the inner archive of the Court. Before the week is out it will be in every noble house and every sect with standing in this city."`,
  },
  {
    kind: 'setContentRealmOverride',
    realm: 'pillarCreation',
  },
  {
    kind: 'flag',
    flag: 'progenitorShrineAccessYear',
    value: 'year',
    global: true,
  },
  {
    kind: 'flag',
    flag: 'progenitorShrineEarlyAccess',
    value: '1',
    global: true,
  },
  ...flagResetSteps,
];

const lifeFlourishingGrantSteps = (flagResetSteps: EventStep[]): EventStep[] => [
  {
    kind: 'text',
    text: 'Halfway back to the bench, the old man stops and turns. He looks at you for a long moment, then straightens his robes with both hands.',
  },
  {
    kind: 'speech',
    character: genericOldMan.name,
    text: `"Three echoes have communed with you at Life Flourishing across three years, every one of them from a realm above." He glances at the attendants, then back to you. "The standing orders hold a second passage, below the one that grants the seniors' courtesy. I have never had cause to read it aloud."`,
  },
  {
    kind: 'text',
    text: 'He draws a folded sheet from inside his robe, opens it against the bench, reads it through once, then lifts his head.',
  },
  {
    kind: 'speech',
    character: genericOldMan.name,
    pose: 'bowing',
    text: `"From this evening forward, the city will receive you as it receives the Life Flourishing seniors. The auction houses will admit you to their deepest vaults. The herb registries will open their reserved pages to you. You will not have to ask twice for anything they sell." He bows lower than he has bowed yet, and holds it. "The steward left for the inner archive while you were still in the chamber. Before the week is out, every noble house and every sect with standing in this city will have read the entry."`,
  },
  {
    kind: 'setContentRealmOverride',
    realm: 'lifeFlourishing',
  },
  {
    kind: 'flag',
    flag: 'progenitorShrineAccessYear',
    value: 'year',
    global: true,
  },
  {
    kind: 'flag',
    flag: 'progenitorShrineEarlyAccess',
    value: '1',
    global: true,
  },
  {
    kind: 'flag',
    flag: 'progenitorShrineEarlyAccessVI',
    value: '1',
    global: true,
  },
  ...flagResetSteps,
];

/**
 * Tracks the calendar year of the most recent qualifying progenitor echo
 * victory. Wins from the same calendar year are skipped so that defeating the
 * same progenitor at both PC and LF tiers in a single year does not stack
 * two credits toward the >= 3 threshold.
 */
const progenitorEchoWinYear = 'progenitorEchoWinYear';

/**
 * Returns event steps that react to a completed progenitor echo communion by
 * tracking it toward content access at the trial's realm. Each echo trial
 * stood at a realm below the target counts the same as a tournament win at
 * that tier, with realm-reactive shrine dialogue acknowledging the gap.
 *
 * Mirrors tournamentRealmQualificationSteps. The standard trial is set at
 * pillar creation; the stronger trial is set at life flourishing.
 */
export const progenitorEchoRealmQualificationSteps = (
  target: 'pillarCreation' | 'lifeFlourishing' = 'pillarCreation',
): EventStep[] => {
  const targetIndex = realms.indexOf(target);

  const flagIncrementSteps: EventStep[] = [];
  for (let i = 0; i <= targetIndex; i++) {
    const flag = tournamentWinsAtRealmFlag(i);
    flagIncrementSteps.push({
      kind: 'flag',
      flag,
      value: `${flag} + 1`,
      global: true,
    });
  }

  const flagResetSteps: EventStep[] = [];
  for (let i = 0; i <= targetIndex; i++) {
    const flag = tournamentWinsAtRealmFlag(i);
    flagResetSteps.push({
      kind: 'flag',
      flag,
      value: '0',
      global: true,
    });
  }

  const dialogueBranches =
    target === 'lifeFlourishing' ? lifeFlourishingDialogueBranches : pillarCreationDialogueBranches;

  const grantSteps =
    target === 'lifeFlourishing'
      ? lifeFlourishingGrantSteps(flagResetSteps)
      : pillarCreationGrantSteps(flagResetSteps);

  return [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `realm < ${target} && contentRealmOverride < ${targetIndex} && progenitorShrineAccessYear != year`,
          children: [
            {
              kind: 'text',
              text: 'The lanterns ringing the awakening chamber dim one by one as the formation gives its qi back into the floor. You step down from the platform. The stones are warm under your feet, the pressure of the echo still settling out of your shoulders as you cross the threshold into the outer hall.',
            },
            {
              kind: 'conditional',
              branches: dialogueBranches,
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: `${progenitorEchoWinYear} != year`,
                  children: [
                    ...flagIncrementSteps,
                    {
                      kind: 'flag',
                      flag: progenitorEchoWinYear,
                      value: 'year',
                      global: true,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: `${tournamentWinsAtRealmFlag(targetIndex)} >= 3`,
                  children: grantSteps,
                },
              ],
            },
          ],
        },
      ],
    },
  ];
};
