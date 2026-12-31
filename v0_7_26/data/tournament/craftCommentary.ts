import type { RecipeHarmonyType } from '../../types/crafting';

/* The stands while the player is at the cauldron, the crafting counterpart to
 * combatCommentary.
 *
 * Everything in this file is SPEECH. It is a person three rows back with a drink and a wager
 * on the bench, shouting at a crafter who cannot hear them, asking whoever is next to them
 * what just happened, or blurting something out because they cannot bear to watch. It is not
 * description. The rules below are what stop it drifting back into description, which is what
 * every line here used to be.
 *
 * 1. AIM EVERY LINE AT SOMEONE. At the crafter, at a neighbour, or at nobody in particular out
 *    of nerves. A line aimed at no one is narration in a costume however concrete its detail:
 *    "Their sleeves are pinned back to the elbow" is a novelist, not a spectator.
 *
 * 2. NEVER STATE THE RULE. The crowd does not know the system and would not recite it if they
 *    did. Speak the fear and leave the mechanic invisible. "How are they going to control a
 *    blaze like that?" never mentions a heat band. Putting an exclamation mark on the win
 *    condition does not turn it into speech.
 *
 * 3. NO COMPOSED JOKES. Two-clause ironic pairings ("I have no idea what they are doing and I
 *    cannot look away", "I would have taken the safe one and slept at night") are punchlines
 *    written for a reader. Nobody speaks in setups and turns.
 *
 * 4. NO INVENTED NUMBERS. "I counted eleven stirs" is contradicted by the step counter on
 *    screen the instant it fires.
 *
 * 5. A LINE MUST DIE IF MOVED. If it would sit just as happily in another pool it is not doing
 *    that pool's job. Each harmony hands the crowd a different thing to shout about, and each
 *    state pool answers one specific moment.
 *
 * 6. CONTRACT EVERYTHING. Nobody in a crowd says "do not" or "they have not". Write the way
 *    the line would be shouted.
 *
 * CRAFT_GENERIC and HARMONY_LINES are drawn every tick with no gate, so they may not assert
 * anything about the live pot. What is always true is the speaker: their nerves, their wager,
 * the neighbour blocking their view, and their opinion of the choice the player made at the
 * board.
 *
 * These are the near seats watching one bench. tournamentCrowdChatter is the wide shot over
 * the whole field, and both pools run in the same round, so nothing here may be something the
 * far stands could say. */

/**
 * Ambient bench noise from the front row, always in the mix so the crowd never loops one
 * state. Since it is ungated it can only be about the speaker: what they want, what they have
 * riding on it, and who is standing in their way.
 */
export const CRAFT_GENERIC: string[] = [
  'Look at the steam coming off that.',
  'Quiet, will you! QUIET!',
  'Go on! GO ON!',
  "I can't look. Tell me when it's over.",
  "My whole month's riding on that bench!",
  'What are they doing? What are they DOING?',
  "Sit down! I can't see a thing!",
  'Somebody pour me a drink.',
  'Did you see that? DID YOU SEE THAT?',
  'Come on, come on, come ON!',
  'Get on with it!',
  "They're going to do it. I know they're going to do it.",
  'How long have they been at it now?',
  'My hands are sweating.',
  'Stop shoving!',
  'Shhh! Shush!',
];

/**
 * The crowd's verdict on the discipline the player committed to at the board. The point of
 * these is that the player's CHOICE gets noticed, so each pool is an opinion about it rather
 * than an account of what it involves.
 */
export const HARMONY_LINES: Record<RecipeHarmonyType, string[]> = {
  returningCycle: [
    "I'd forget the order as soon as someone rang the bell!",
    "Don't talk to me. I'm trying to remember their opening moves.",
    "Returning Cycle? I hope they've got a better memory than you!",
  ],
  // A fire that dies unless it is fed and scorches if it is overfed. Everyone in the stands
  // knows fire, and can feel this one, so they fear it on the crafter's behalf.
  forge: [
    'How are they going to control a blaze like that?',
    'The heat down there must be unbearable!',
    'You can feel it from up here. From up HERE!',
    "They're going to cook the whole thing.",
    "I wouldn't put my hands within a foot of that.",
    "Somebody's getting burned today, mark me.",
  ],
  // Three unlike things have to make a mixture somebody once wrote down. The stands have
  // standing here, because everybody's family swore by a remedy.
  alchemical: [
    "They're going to poison somebody!",
    "I wouldn't drink a drop of that.",
    'How does anyone keep all those mixtures in their head?',
    'My grandmother knew three mixtures. THREE!',
    'Who on earth taught them all that?',
    'Go on, get the last one right!',
  ],
  // Fine marks that take an age and can be spoiled in a heartbeat. The crowd holds its breath.
  inscription: [
    "Don't let them slip. Please don't let them slip.",
    "I couldn't draw a straight line to save my life.",
    'All that fiddly work. My eyes hurt from here.',
    'How steady do your hands have to be for that?',
    "Look how close they're leaning in.",
    "I'd have spoiled it in the first minute.",
  ],
  // The same motion until it pays. Tedium is universal, so the stands know exactly what this
  // costs a person.
  resonance: [
    "The same stroke over and over. How don't they go mad?",
    "They've been at that since the bell!",
    'My wrist aches just watching this.',
    "Don't stop. DON'T STOP.",
    'How long can anyone keep that up?',
    'Round and round and round.',
  ],
  // No pattern to lean on and twice the work. The crowd cannot believe anyone chose it.
  formless: [
    'Formless! In a CONTEST!',
    'They picked the hard road on purpose. On PURPOSE!',
    'Nobody does that. Nobody!',
    "Are they showing off? I think they're showing off.",
    "They've got nothing to lean on down there.",
    "That's madness. That's actual madness.",
  ],
  // Everything in pairs, which is the one harmony the stands can follow along with.
  enhancingEcho: [
    'Twice! They do everything twice!',
    'Watch, watch, here comes the second one!',
    'There it is again! Did you hear it?',
    'Again! They always do it again!',
    "I'm counting along. Are you counting along?",
    'You could dance to this.',
  ],
  // The demand flips the moment it is met, which the stands read as the judges being unfair.
  eccentricDecree: [
    'The judges keep changing it on them!',
    "How's anyone meant to keep up with that?",
    "That's not fair. That's not fair on them!",
    "It's moved again! Look at them scramble!",
    'Make your minds up!',
    "They can't get a moment down there.",
  ],
  // Every repeated move risks the whole growing cadence. The stands listen for the break.
  captivatingCadence: [
    'Here comes a different one!',
    'Wait for it. Wait for it.',
    "Don't you dare repeat yourself.",
    'Keep the chain going. Keep it GOING.',
    'Listen to those chimes!',
    "I'd lose the count halfway through.",
  ],
};

/**
 * Every state the crowd can read off a live craft, keyed the way combat keys its signature
 * states. The hook detects which currently hold and weights their pools up, so a craft in
 * several states draws varied chatter instead of looping one bucket.
 */
export const CRAFT_STATE_LINES: Record<string, string[]> = {
  // ---- Opening -----------------------------------------------------------
  opening: [
    'Here we go! Here we go!',
    "That's the bell! Sit down, sit DOWN!",
    'Right. This is it.',
    'Good luck to them!',
    'Come on. Come on now.',
    "Quiet! It's started!",
    "I can't bear this already.",
  ],

  // ---- Forge Works: the heat band ---------------------------------------
  forgeHeatPerfect: [
    "That's it! Hold it right there!",
    "Don't touch it! Leave it alone!",
    'Look at that flame. LOOK at it.',
    'Hold it, hold it, HOLD IT!',
    'Beautiful. Absolutely beautiful.',
  ],
  forgeHeatLow: [
    "It's dying! Feed it!",
    'More heat! Give it more heat!',
    "The fire's going out on them!",
    'Come on, wake it up!',
  ],
  forgeHeatFrozen: [
    "The fire's OUT! The fire's out!",
    'How did they let that happen?!',
    "It's gone cold! It's gone stone cold!",
    'Oh no. No, no, no.',
  ],
  forgeHeatHigh: [
    'Too hot! TOO HOT!',
    'Pull it back! Pull it back!',
    "They're going to burn it!",
    'Take it off the heat!',
  ],
  forgeHeatOverblown: [
    'Everyone get back from the rail!',
    "It's going to blow!",
    'Somebody stop them!',
    'I can feel it from HERE!',
  ],

  // ---- Alchemical Arts: charges and reactions ---------------------------
  alchemicalCharging: [
    'Not that one! NOT THAT ONE!',
    'Careful now. Careful!',
    "What're they reaching for?",
    'Go on, get it right!',
  ],
  alchemicalReaction: [
    'IT TOOK! It took!',
    'Did you see that?! Did you SEE it?',
    'They knew it! They knew the mixture!',
    'YES! Go on!',
  ],

  // ---- Inscribed Patterns: blocks and stacks ----------------------------
  inscriptionBlockClosing: [
    'One more! ONE MORE!',
    "Don't ruin it now!",
    'Careful. Careful!',
    'Come on, finish it!',
  ],
  inscriptionBlocks: [
    "Look what they've done already!",
    'Not a mark out of place on any of it!',
    "That's beautiful work. Beautiful!",
  ],
  inscriptionStacks: [
    "Don't slip. Whatever they do, don't slip!",
    "They've got so much to lose now!",
    "My heart can't take this.",
  ],
  inscriptionBroken: [
    'NO! Oh, no!',
    'All that work! ALL OF IT!',
    "I can't look. I can't look!",
    "They've spoiled it!",
  ],

  // ---- Spiritual Resonance ----------------------------------------------
  resonanceBuilding: [
    "They've got it going now!",
    'Again! Do it again!',
    'Keep going. Keep GOING!',
  ],
  resonanceDeep: [
    "Don't stop. DON'T STOP.",
    'How much longer can they keep this up?',
    "Nobody could hold that. Nobody!",
    'Steady. Steady!',
  ],
  resonanceBreaking: [
    'What are they DOING?!',
    'No! Why?! WHY?!',
    "They've thrown it away!",
    'Somebody tell me why they did that.',
  ],

  // ---- Enhancing Echo ----------------------------------------------------
  echoAttuned: [
    'Again! The same again!',
    'Match it! MATCH IT!',
    'Now the second one. Come on.',
  ],
  echoLanded: [
    "Two! That's two!",
    'Straight back at it! Beautiful!',
    'Yes! Again!',
  ],
  echoDiscord: [
    'No! That was the wrong one!',
    "They've broken it!",
    'Oh, that was careless!',
  ],

  // ---- Eccentric Decree --------------------------------------------------
  decreeCompletion: [
    'Bigger! They need to go bigger!',
    'Pile it in! Get it in there!',
    'No time to be delicate now!',
  ],
  decreePerfection: [
    'Careful now! Small and careful!',
    'Slow down! SLOW DOWN!',
    'Take your time. Take your time!',
  ],
  decreeHit: [
    "Yes! That's what it wanted!",
    'They read it right!',
    'Good! GOOD!',
  ],
  decreeStray: [
    'The other one! They wanted the OTHER one!',
    'No! Not that!',
    "Oh, that's cost them!",
  ],

  // ---- Formless Way ------------------------------------------------------
  formlessGrind: [
    'Still going. Look at them, still going!',
    'Nobody made them pick this!',
    "I'd have given up an hour ago.",
    'They chose this. They actually chose this!',
  ],

  // ---- The cauldron's condition (a colour anyone can see) ----------------
  conditionBrilliant: [
    'Look at it! LOOK AT IT!',
    'Now! Do it NOW!',
    'Have you ever seen anything like that?',
  ],
  conditionHarmonious: [
    "It's turned! It's turned for them!",
    'Now push! PUSH!',
    "Everything's going their way!",
  ],
  conditionResistant: [
    "It's turned on them!",
    "Look how hard they're having to push!",
    'Oh, this is bad. This is bad.',
  ],
  conditionCorrupted: [
    'Get back! GET BACK from the rail!',
    "That's not right. That's not RIGHT.",
    "Something's gone very wrong down there!",
  ],

  // ---- The harmony they are holding -------------------------------------
  harmonyHigh: [
    'Everything they touch is working!',
    'Look at them go!',
    "That's the best work on the whole floor!",
  ],
  harmonyLow: [
    "It's all falling apart on them.",
    "They've lost it. They've lost the thread of it.",
    'Somebody help them!',
  ],

  // ---- Danger ------------------------------------------------------------
  stabilityLow: [
    "That pot's about to crack, I'm telling you!",
    'Stop! Hold it together! HOLD IT TOGETHER!',
    "Look at the fractures, it's coming apart!",
    "One more like that and it's over.",
    "The cauldron's screaming. Can you hear it?",
    "Pull the flame back, you'll lose the whole thing!",
    "I can't watch. Tell me when it's done.",
    'Ease off! Please, just ease off!',
  ],
  poolLow: [
    "They're running on fumes now.",
    "That's the qi almost gone. Make it count.",
    'You can see the strain in their shoulders.',
    "They've got nothing left! Nothing!",
    'Their hands are shaking. Can you see it?',
    "They're going to collapse!",
    'Somebody get down there!',
  ],
  toxicityHigh: [
    "How many pills is that now?!",
    "They're going to make themselves sick!",
    'Look at the colour of them!',
    'Somebody stop them!',
  ],
  pillTaken: [
    'Another one down!',
    'What did they just take?',
    "Another one! How many's that?",
  ],

  // ---- The player's own build: what their loadout is doing to the bench --
  buildFocus: [
    "What're they waiting for?",
    "They're saving it up. Watch.",
    "Something's coming. I can feel it.",
  ],
  buildFocusSpent: [
    'THERE IT IS!',
    "That's what they were saving!",
    'All of it at once! Did you see?!',
  ],
  buildInsight: [
    "Look how careful they're being.",
    'Slow. So slow. And every one lands.',
    "They're not rushing a thing.",
  ],
  buildInsightDeep: [
    "They haven't moved in a full minute!",
    "What're they seeing in there?",
    'Look at their face!',
  ],
  buildPressure: [
    "They're cramming that pot!",
    'How much more can it take?',
    "That thing's going to give.",
  ],
  buildPressureDeep: [
    'The rim is bending! Can you see it bending?',
    "It's going to burst! It's going to BURST!",
    "They're mad. They're actually mad.",
  ],
  buildCheap: [
    'How are they doing that on so little?',
    "They've barely broken a sweat!",
    "Where's it all coming from?",
  ],
  buildStabilityCheap: [
    'That cauldron still looks brand new!',
    'Not a scratch on it. Not one!',
    "How's that pot still whole?",
  ],
  buildDear: [
    "They're burning through everything!",
    'Look at the state of them!',
    "They can't keep spending like that!",
  ],
  buildSustain: [
    "They haven't slowed down once!",
    'Where do they get it from?',
    "I'd have dropped hours ago.",
  ],
  buildSure: [
    "They haven't missed once!",
    'Nothing goes wrong for them. Nothing!',
    "It's not fair. It's not FAIR.",
  ],
  buildCrit: [
    'Again! Look at it jump again!',
    'Every few strokes it does that!',
    'How are they getting so much out of it?',
  ],
  buildDelayed: [
    "They've set something up. Watch.",
    'What did they just do?',
    "Something's coming. Any moment now.",
  ],
  buildCascading: [
    "It's running away with them!",
    'One after another after another!',
    "It's not stopping! It's not stopping!",
  ],
  buildGoldenPath: [
    "Every step in order! Don't slip!",
    'One at a time. One at a time!',
    "They can't put a foot wrong now.",
  ],
  buildReckless: [
    "They're going to hurt themselves!",
    'Somebody stop them before they lose a hand!',
    'Reckless! Absolutely reckless!',
  ],
  buildHarmonious: [
    "It's doing the work for them!",
    'Look how easy they make it!',
    "They're barely touching it!",
  ],
  gambleHit: [
    'They went for it! THEY WENT FOR IT!',
    'Nerve! Pure nerve!',
    "I'd never have dared!",
    "Nobody else would've tried that!",
  ],
  gambleLongHit: [
    "I've never seen that work. NEVER!",
    'What?! WHAT?!',
    "They shouldn't have got away with that!",
  ],
  gambleMissed: [
    'Ohhh! So close!',
    'It slipped! It slipped away!',
    'They had it! They HAD it!',
    "That's heartbreaking.",
  ],

  // ---- Where they stand against the mark --------------------------------
  ahead: [
    "They've done it! They've already done it!",
    'They could stop now! Why are they still going?!',
    'Greedy! Wonderfully greedy!',
    "Look at them go. They're not finished!",
    "Nobody's beating that. Nobody!",
    'More! Give us more!',
  ],
  behind: [
    'Come on! Find something!',
    "They're still behind. They're still behind!",
    "There's time. There's still time!",
    "Don't give up on them yet!",
    "Anyone else would've quit by now.",
    'Please. Please!',
  ],
  closing: [
    "That's it! Bring it home!",
    'Almost there! ALMOST THERE!',
    'Everybody up! Everybody UP!',
    "Don't rush it now!",
    'Hold your nerve!',
    'The judges are coming over. Look!',
  ],
  steady: [
    "They haven't put a foot wrong.",
    "This is going beautifully.",
    'I could watch this all day.',
    'Look at the judges. Look at their faces!',
    'Not a thing to worry about. Not one thing.',
    "I couldn't do that in ten years.",
  ],
};
