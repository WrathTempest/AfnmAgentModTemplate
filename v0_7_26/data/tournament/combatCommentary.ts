import type { TechniqueElement } from '../../types/element';

// Commentary for the player's own tournament bout: the announcer (Level 1) and the crowd
// (Level 2) reacting to what actually happens on the platform. Everything here is keyed to
// REAL events read off combat state: which school the player leans on and the state their
// build is in. But NOTHING here names an internal game term. No round numbers, no buff names,
// no "stacks" or "barrier" or "toxicity". The crowd and caster only ever describe what they
// can SEE and FEEL from the stands: blood gone black, the sky pressing down, a fungus
// swallowing the boards. Every line is how the mechanic surfaces in the world, never the
// mechanic itself.
//
// Most festivals are single-school, so a whole bout draws from one SCHOOL_LINES pool. Each
// pool is kept large (~20+) so the crowd never loops.

/** Per-school flavour, describing how that school's fighting looks from the stands. Kept large
 *  because single-school festivals draw from one pool for a whole fight. */
export const SCHOOL_LINES: Record<TechniqueElement, string[]> = {
  blood: [
    'How does anyone bleed themselves like that and keep swinging?',
    "Their own blood's turned against them, and still they push forward. It's madness.",
    'Blood arts. They pay for every strike in their own veins.',
    "Their blood's gone dark and thick, and they don't even flinch.",
    "Red qi everywhere. My skin's crawling from up here.",
    "They're one bad wound from bleeding out, and they know it.",
    "Blood cultivators terrify me. They fight like they've nothing left to lose.",
    'The more they ruin themselves, the harder they hit. A slow suicide with a fist on the end.',
    'Every wound they take, they turn into a weapon. Ghastly.',
    'You have to be half-mad to walk the blood path.',
    "The platform's going to need a good scrub after this one.",
    'They spill that darkness or it kills them. No middle ground.',
    "That's not sweat on the boards down there. That's a blood cultivator warming up.",
    'The stronger they get, the closer to death they dance. Blood arts.',
    'They say blood cultivators die young. Watch this and you believe it.',
    "They're feeding their own life into every blow. Chilling.",
    'Blood for power, always. The oldest bargain there is.',
    "Their veins are black to the wrist and they haven't slowed a step.",
    'The red path. Beautiful and horrifying in equal measure.',
    'They cultivate with their own blood. Who thinks of that?',
    'A blood cultivator in full fury is the scariest sight in this arena.',
    'One slip and all that spilled blood turns on them at once.',
  ],
  fist: [
    "The force behind them is building like a landslide. They're a mountain waiting to fall.",
    'Pure fist arts. No tricks, just force building on force.',
    "Every step feeds the next. That's the beauty of the fist.",
    "They're spending qi like water to keep that assault rolling.",
    'Fist cultivators hit like a falling mountain. You feel it in your teeth.',
    "Watch the force gather. When it breaks, someone's going flying.",
    'No blade, no puppet, just two fists and a mountain of will.',
    "That's beast-strength in those arms. Ying Meihua would be proud.",
    "They can't stop moving. Fist arts live and die on tempo.",
    'Raw power, blow after blow. My hands hurt just watching.',
    'The fist path is the honest one. Hit hard, hit again, never stop.',
    "You can't out-wait a fist cultivator. They only get stronger.",
    'Every strike costs them qi and they pay it gladly.',
    "That's the kind of punch that ends careers.",
    "All that gathered force is a monster. Let it build and you've already lost.",
    'They fight like an avalanche. Nothing fancy, nothing survives.',
    'Golden qi rolling off them in waves. Classic fist arts.',
    "One clean hit from that and it's lights out.",
    'They train those bodies until the body itself is the weapon.',
    'Keep that force rolling and the whole platform trembles.',
    'Fist arts. The first school, and still the most terrifying up close.',
    'No shortcuts on the fist path. Just years of pain made into force.',
  ],
  weapon: [
    'Blades out of thin air. House Jinshu would kill for that talent.',
    "Weapon arts. Give them a breath and they'll build a whole armoury.",
    'Steel everywhere. How do you fight a moving arsenal?',
    "Every moment they forge something new. It's terrifying to face.",
    "Metal and qi, spun into weapons mid-fight. Te Jinshu's legacy.",
    "They're not fighting one opponent, they're fighting a whole workshop.",
    'Look at those blades circling. Death by a hundred edges.',
    "A weapon cultivator never runs out of options. That's the horror of it.",
    'They forge faster than anyone can break. Give it a moment more.',
    "That's craft and combat in one breath. Astonishing control.",
    'Puppets doing the dying so the master never has to. Cold.',
    'Every blade they raise is another problem for the other one.',
    'Weapon arts. The patient assassin of schools. Watch the steel pile up.',
    "You can't disarm someone who makes new arms from nothing.",
    'The forge never stops for a Jinshu-style fighter.',
    "So many blades I've lost count, and they keep coming.",
    "That's a one-cultivator army down there.",
    "Steel answers to them like it's alive. Unnerving.",
    "Give a weapon cultivator time and you've handed them the fight.",
    "Every strike's backed by a rack of blades. Overwhelming.",
    'They fight like a siege engine. Slow to start, impossible to stop.',
    'The metal does the work. The cultivator just points.',
  ],
  cloud: [
    'You can feel the pressure from up here. Cloud arts, no mistaking it.',
    'The air itself is turning on their opponent. Suffocating.',
    'Cloud arts. Every breath their opponent takes, the weight doubles.',
    'The weight of the whole sky is on that platform.',
    "House Gian's birthright. Pressure that crushes without a touch.",
    "Their opponent's gasping and nobody's even landed a blow.",
    'Cloud cultivators smother you. Slow, patient, inescapable.',
    'Watch the pressure build. Every moment it grows heavier.',
    "That's the crushing patience of the heavens made into a technique.",
    'The Blizzard Princess fights like this. Cold and inevitable.',
    "You don't beat cloud arts fast. You just hope to keep breathing.",
    'The whole arena feels heavier when they cultivate. Remarkable.',
    "The air's thick as deep water down there. Their opponent's running out of room.",
    'Cloud arts only deepen as they go. The longer it runs, the deadlier.',
    "It's like fighting the weather. Good luck with that.",
    "They bend the very air. That's high cloud cultivation.",
    'Suffocation as an art form. Elegant and merciless.',
    "The pressure's building. Someone down there can barely stand.",
    'Grey qi settling over the platform like a storm front.',
    "Diao Gian's path. The sky itself leaning on your shoulders.",
    "They don't chase. They just make the world too heavy to move.",
    'Every technique opens the way for the next. Endless pressure.',
  ],
  celestial: [
    'Sun to moon and back. Celestial arts are impossible to read.',
    'One breath it scorches, the next it freezes. Beautiful and cruel.',
    'Celestial cultivation. The heavens themselves lend a hand.',
    "Watch them swap sun for moon mid-strike. You can't brace for that.",
    'The Sun Princess fights like this. Blinding one moment, frozen the next.',
    "Lu Bu Lin's legacy. The fury of the sun in a single palm.",
    "They're painting with starlight down there. Deadly starlight.",
    'Blazing heat to killing cold in a heartbeat. Nobody guards both.',
    "Celestial arts. You never know which heaven's about to fall on you.",
    "That heat would've cooked a lesser cultivator on the spot.",
    'Now the freeze. See how they flip the whole fight in one move?',
    "House Lin's pride. Sun and moon at their fingertips.",
    'The stars answer to them. What a thing to witness.',
    'You brace for fire and they hit you with frost. Every time.',
    "That's the light of the firmament itself in their strikes.",
    "Celestial cultivators fight like the sky can't pick a season.",
    'Sun, moon, and everything between. No pattern to read.',
    'The heavens gave them a nasty gift, and they use it well.',
    "Blinding, then bitter cold. My eyes don't know where to look.",
    "That's not qi, that's a piece of the sun on that platform.",
    "The moon's turn now. Watch everything slow and freeze.",
    'Celestial arts. As close to the heavens as a mortal gets.',
  ],
  blossom: [
    'That bloom just keeps growing. Give it a moment and look out.',
    'Blossom arts. Gentle now, devastating later.',
    'Every moment feeds the bloom, and the danger climbs with it.',
    "They're cultivating a garden of pain over there.",
    "Dong Tiang's path. Growth, decay, and everything that grows back worse.",
    'Right now it looks gentle. Wait for the flower to open.',
    'Blossom cultivators play the long game, then end it all at once.',
    'Petals everywhere, and every one of them cuts.',
    "The longer this runs, the bigger that bloom gets. It's only a matter of time.",
    "That's the pink qi of the blossom. Looks pretty. Isn't.",
    "They're not rushing. They don't have to. The bloom does the work.",
    "Cycles of growth and rot. Nature's cruelest lesson, weaponised.",
    'Underestimate a blossom cultivator early and you die late.',
    "Look at that garden spread. Their opponent's running out of time.",
    "Slow, steady, then all at once. That's the blossom way.",
    'They invented the pill, and they invented this. Lovely and lethal.',
    "Every moment that passes, the flower's bigger and hungrier.",
    'Patience like that unsettles me more than any wild swing.',
    'They let it grow and grow, then the whole field comes down.',
    'Blossom arts. The gardener always wins if you give them time.',
    "That bloom's about to open, and I would not want to be near it.",
    'Pink petals, black intent. Classic blossom cultivation.',
  ],
  none: [
    'No school, no crutch, just raw skill. I respect that.',
    'Fighting bare, on instinct alone. Brave or foolish.',
    "Unaligned and holding their own. That's something special.",
    'No qi tricks, just timing and grit. The purest fight there is.',
    'They picked no path and still made it here. Remarkable.',
    'Nothing up their sleeves. Just skill and a stubborn will.',
    'A neutral cultivator among all these schools. Underdog of the day.',
    "No signature art, and still dangerous. How's that for talent?",
    'They fight like the schools are a crutch they never needed.',
    "Raw and unrefined, and it's working. Who'd have thought?",
  ],
};

// Notable states a build can be in, described as they LOOK from the stands. Each key is
// detected off real combat state (buffs, resource levels, the enemy's condition), but the
// text never names any of that. It only describes the visible, felt phenomenon: darkening
// blood, gathered force, a swelling fungus, the pressing sky.
export const STATE_LINES: Record<string, string[]> = {
  // ---- blood ----
  bloodCorruption: [
    "Their blood's turned black in their veins and still they stand!",
    'That much ruin in their own body would kill a lesser cultivator outright.',
    'The corruption is eating them alive and they will not slow!',
    'Look at the blood weeping from their skin. One bad moment and it is over.',
  ],
  bloodReservoir: [
    'Look how little blood they let flow. Every drop saved for later. Ruthless, patient.',
    'They are hoarding their own lifeblood like a miser. It will all come due at once.',
    'They spill nothing they do not have to. A cultivator built to bleed you first.',
  ],
  bloodLifeforce: [
    'They are burning their own life away for this! All of it, nothing held back!',
    'That is their very vitality feeding the strike. There is no getting it back.',
    'They traded their health itself for raw power. A one-way road, and they took it.',
  ],
  bloodOnEdge: [
    'Bleeding out and ruining themselves further! Madness, and I love it!',
    'One heartbeat from the grave and pushing harder. Unbelievable!',
    'Every breath is costing them blood they cannot spare!',
  ],
  bloodReinforced: [
    'The corruption bites and they just shrug it off. Remarkable control.',
    'They have turned their own tainted blood into armour. Built to outlast anyone.',
    'That ruin should be crippling them, and it barely shows. Astonishing.',
  ],
  bloodEcho: [
    "The air around them is throbbing like a second heartbeat. Whatever's building in there wants out.",
    'You can feel the pressure of it from the stands. All that blood-force, coiling to burst!',
    'Something is reverberating through them, wound tighter with every strike. This will not end quietly.',
  ],
  bloodTitan: [
    'They are swelling! Blood packed into muscle until they tower over the platform!',
    'Look at the size of them now, gorged on their own blood into a giant!',
    'Their frame has ballooned monstrous and unnatural. A titan built of blood and will!',
  ],
  bloodAmplified: [
    'They just burned away half their own body in a heartbeat, and rose up stronger for it. Terrifying!',
    'That was almost everything they had, spent in one breath to ascend. What a gamble!',
    'They have forced themselves into some higher, hungrier state, and paid for it in their own flesh!',
  ],
  bloodRituals: [
    'Rite upon rite, all burning at once! They are feeding a whole ceremony with their own blood!',
    'So many blood-rites running together, each one feeding the next. Ghastly, and brilliant!',
    'The platform has become an altar. Every rite they hold is paid for in their own ruin!',
  ],
  bloodFury: [
    'Every wound they take, they hit back harder! The more you hurt them, the worse it gets!',
    'They are feeding on their own pain now. Strike them and you only make them stronger!',
    'The punishment is stoking a rage in them. Watch the power climb with every hit they take!',
  ],
  // ---- fist ----
  fistMomentum: [
    'The force behind them is building like a landslide about to break!',
    'Every blow lands heavier than the last. Get out of the way!',
    'They have not stopped moving, and you can feel the weight of it from here!',
    'Unstoppable now. The next strike could level a wall!',
  ],
  fistInfusion: [
    'Their whole body is alight with power now. A weapon head to toe!',
    'Look at that surge. Raw force with a sharpened edge!',
    'They have poured everything into their frame. Watch the next blow!',
  ],
  fistFocus: [
    'Every strike lands exactly where they mean it. Nothing wasted!',
    'They are in the zone now. Cold, perfect aim, blow after blow.',
    'Not a wild swing in sight. Deadly precision.',
  ],
  fistStance: [
    'They have found their footing, and the whole rhythm just shifted!',
    'Settled and rooted now. This is where the real fist arts begin.',
    'Watch their stance lock in. The tempo of the fight just changed.',
  ],
  fistDisrupt: [
    'They have sealed a meridian! Their opponent is fighting half-crippled now!',
    "Their opponent's qi is knotted up. They are being taken apart from the inside.",
    'A fist that shuts down your qi is a nightmare. Their opponent is in real trouble.',
  ],
  fistGoldenAura: [
    'Golden light is wreathing their fists, brighter with every blow. Blinding to watch!',
    'Their hands are wrapped in gold now, and it flares hotter with each strike!',
    'That golden qi is building around them like a rising dawn. Beautiful and brutal!',
  ],
  fistDeadlyFocus: [
    'Their killing intent has sharpened to a razor. Every strike aimed to end it!',
    'You can feel the intent radiating off them. Cold, precise, lethal!',
    'They have narrowed to a single deadly purpose. Nothing exists for them but the finish!',
  ],
  fistTranscendent: [
    'They have pushed their focus past anything mortal! This is another level entirely!',
    'Look at that stillness in the eye of the storm. They have transcended the fight itself!',
    'Their concentration has gone somewhere the rest of us cannot follow. Unreal!',
  ],
  fistUnstoppable: [
    'All that gathered force just became unstoppable! Nothing on this platform can halt them now!',
    'They have turned into a force of nature. There is no stopping what is coming!',
    'Whatever they built up, it is past the point of no return. Get clear!',
  ],
  fistFinisher: [
    'They are winding up something enormous! The whole arena can feel it coming!',
    'That is a mountain-shattering blow they are loading. I would not want to be on the end of it!',
    'Here it comes! A strike with everything behind it, and it is aimed to end this!',
  ],
  // ---- weapon ----
  weaponArsenal: [
    'Look at all that steel in the air! A whole armoury circling them!',
    'So many blades I have lost count! It is a siege down there!',
    'They have raised an army of weapons from nothing. How do you fight that?',
    'The forge has not stopped once all bout. Metal everywhere!',
  ],
  weaponShards: [
    'Look at that hoard of metal. They can shape it into anything they please.',
    'A stockpile of steel like that, and the arsenal is only getting bigger.',
    'They are sitting on a mountain of metal. The next blade could be monstrous.',
  ],
  weaponStorm: [
    'A whirlwind of steel! The whole platform is a storm of blades!',
    'Weapons flying from every angle! Their opponent is surrounded!',
    'This is the storm they were building toward. Nowhere left to run!',
  ],
  weaponTitan: [
    'They have forged a giant of metal! That thing is a whole fight by itself!',
    'Look at the size of that war-machine! A monster of steel, and it is theirs!',
    'That is no dancing dagger. That is a titan of iron on the platform!',
  ],
  weaponBreak: [
    "Their opponent's blade is cracked! Nothing left to guard with!",
    'The defence is shattered. Now every weapon pours through the gap!',
    'A broken guard against all that steel? This gets ugly fast.',
  ],
  weaponDance: [
    'A whole halo of blades is spinning around them now! A living whirlwind of steel!',
    'Look at all those weapons dancing on their own. You cannot get near them!',
    'The air is thick with orbiting steel, every blade striking on its own. Mesmerising!',
  ],
  weaponPuppets: [
    'They have raised an escort of iron giants! Forged soldiers fighting at their side!',
    'Look at those metal sentinels standing guard. An army of iron!',
    'They are not alone on that platform now. Their forged warriors fight for them!',
  ],
  weaponTempered: [
    'Every blade out there has been folded and re-folded till it screams. Nothing but edge now!',
    'Look at that steel gleam. They have honed the whole arsenal to a razor!',
    'Those weapons are keener now than when they were forged. Merciless craft!',
  ],
  weaponShell: [
    'They have sheathed themselves in living metal! A shell that mends as fast as it cracks!',
    'Look at that carapace of steel wrapping them. Good luck getting a blade through it!',
    'Metal is crawling over their skin like armour with a mind of its own. Impervious!',
  ],
  weaponEdge: [
    'Runework is glowing along every blade now. Each strike keener than the last!',
    'Those edges are singing with power, sharpened past what any whetstone could do!',
    'The runes flare as they strike. A killing edge on every weapon out there!',
  ],
  // ---- cloud ----
  cloudStorm: [
    'They have pulled half the sky down onto the platform! Feel the weight of it!',
    'The pressure alone could crush stone. Their opponent can barely breathe!',
    'A storm has gathered over that platform, and it is still growing!',
    'The air has gone thick as water. You can feel it up in the stands!',
  ],
  cloudFrozen: [
    'The whole tempest has frozen solid! Cold and crushing at once. Merciless.',
    'Ice and pressure together now. Their opponent is trapped in both.',
    'Frozen to the bone and pinned under the weight of the sky. Beautiful and lethal.',
  ],
  cloudSuppress: [
    'The wind is pinning their opponent down! Whatever they try is smothered before it starts.',
    'Their opponent cannot get a single move off. Held flat by the gale.',
    'Total control. Their opponent is buried under the wind.',
  ],
  cloudShroud: [
    'They are wrapped in a living gale. Good luck landing a clean hit through that!',
    "The wind turns half their opponent's blows aside. Elusive as the sky.",
    'Shrouded in wind. You cannot catch what you cannot reach.',
  ],
  cloudAscension: [
    'They are climbing the storm itself now, higher and higher. Terrifying!',
    'The tempest lifts them, and every gust feeds the next. This is high cloud cultivation.',
    'They have risen onto the storm. The whole platform is beneath a gathering sky.',
  ],
  cloudThunder: [
    'Lightning is crackling through the whole storm now! You can smell it from up here!',
    'The tempest has gone electric! Thunder rolling with every move they make!',
    'Bolts arcing across the platform! That storm is charged to bursting!',
  ],
  cloudBlizzard: [
    'The heart of that storm has gone to killing cold! Frost spreading across the boards!',
    'A blizzard has set in down there. Their opponent is fighting through a whiteout!',
    'The cold pouring off that storm is savage. Even the stands are shivering!',
  ],
  cloudSeed: [
    "They have planted the storm's own seed! It is feeding itself now, growing with every breath!",
    'That tempest has gone self-sustaining. Every move they make only makes it worse!',
    'The storm has taken on a life of its own. It will only grow from here!',
  ],
  cloudSlipstream: [
    "They are riding the storm's own currents now, striking from impossible angles!",
    'Look at them slip through the wind! The tempest carries them where it likes!',
    'They have become part of the storm, flowing with it, striking out of nowhere!',
  ],
  cloudFrostbite: [
    'Their opponent is rimed with frost! Every wound bites twice as deep in that cold!',
    'The enemy is slowing, freezing solid where they stand. Merciless!',
    'Look at the ice creeping over their opponent. The cold is doing half the work now!',
  ],
  // ---- celestial ----
  celestialSun: [
    'The sun itself is blazing off them! Blinding!',
    'They have become a second sun on that platform. I can feel the heat from here!',
    'Pure solar fury. Their opponent is squinting into the glare!',
    'Light pours off them in waves. Scorching to even look at.',
  ],
  celestialMoon: [
    'Everything around them is freezing over! The cold is creeping up the stands!',
    'Moonlight cold as the void. Their opponent is slowing to ice!',
    'All frost now. The chill of it is beautiful and deadly.',
    'The platform is rimed with frost. The moon at its full and cruel height!',
  ],
  celestialEclipse: [
    'Blazing heat and killing cold at once! An eclipse made flesh!',
    'They are holding day and night together. Nobody can guard against both!',
    'Scorch and freeze in the same breath. Impossible to read, impossible to brace!',
  ],
  celestialAttune: [
    'The heavens answer their every strike now. In perfect harmony with the sky.',
    'They and the firmament are moving as one. Extraordinary!',
    'The stars lean their way. The sky itself is on their side.',
  ],
  celestialStar: [
    'They have called a star down to fight at their side! A piece of the firmament, given form!',
    'Starlight made solid, standing guard over them. The heavens keep watch!',
    'Look at that light beside them. Lu Bu Lin himself walked this path.',
  ],
  celestialScorch: [
    'Their opponent is scorched and reeling! The sun did its work.',
    'Marked by sun and moon both. Their opponent has nowhere safe to stand.',
    'Look at their opponent flinch from the light. Wide open now.',
  ],
  celestialSunfury: [
    "The sun's fury is pouring off them! A blazing aura, hot enough to feel from up here!",
    'They have stoked the sun to its peak! Light and heat rolling off them in waves!',
    'Pure solar wrath is wreathing them now. Blinding, scorching, magnificent!',
  ],
  celestialTwilight: [
    'They are standing right between sun and moon, and both are answering! Dusk and dawn at once!',
    'Neither day nor night, but the sharp edge between them. What a place to fight from!',
    'They have caught the twilight itself, and it has honed them to a killing edge!',
  ],
  celestialHarmonic: [
    'Sun and moon in perfect balance, and it is lifting everything they do!',
    'Look at that equilibrium! Day and night held in perfect poise, and the power it grants!',
    'They have found the balance point between the heavens, and it raises them higher every moment!',
  ],
  celestialTwisting: [
    'The heavens are spinning around them now, day into night into day! Dizzying!',
    'Sun to moon and back, faster and faster. They have set the sky itself turning!',
    'The whole firmament is wheeling on its axis above that platform. Astonishing!',
  ],
  celestialMeteor: [
    'They have called a star down out of the sky, and it is growing as it falls!',
    'Look up! A falling star, gathering weight with every heartbeat, and it is aimed down there!',
    'A piece of the heavens is plummeting toward the platform, bigger by the moment. Run!',
  ],
  // ---- blossom ----
  blossomFungal: [
    'That fungus has grown enormous! It is swallowing the whole platform!',
    'Look at the size of that growth. Give it one more moment and run!',
    'The bloom is spreading everywhere. Their opponent is being consumed!',
    'The biggest growth I have seen all festival, and it is still climbing!',
  ],
  blossomBloom: [
    'The flower they have nurtured is fully open now, and everything near it withers!',
    'Magnificent, and lethal. That bloom took the whole fight to grow.',
    'Patience paid off. The blossom has opened, and now it bites!',
    'What a bloom. Petals wide, and death in every one.',
  ],
  blossomSpores: [
    'Spores everywhere! Breathe wrong down there and you are already lost.',
    'They have seeded the whole platform. It only spreads from here.',
    'Their opponent is fighting the very air now. Poison in every breath.',
  ],
  blossomToxic: [
    'The rot is setting in! Decay is doing the killing for them now.',
    'Their opponent withers a little more with every passing moment. Merciless.',
    'They have turned the platform into a poisoned garden. Grim, and it works.',
  ],
  blossomVicious: [
    'The gentle gardener just showed its teeth. That bloom has turned savage!',
    'Petals like razors now. The patient game is over.',
    'That flower came to draw blood. Beautiful, and it cuts.',
  ],
  blossomOvergrowth: [
    'That flower has reached full bloom, perfect and monstrous! Grown as far as it can go!',
    'Look at that blossom, swollen to its absolute limit, lethal in every petal!',
    'They have grown it to full, terrible maturity. A masterwork of a killing flower!',
  ],
  blossomHeart: [
    'A great pulsing heart has taken root on the platform, feeding every growth at once!',
    'Look at that thing beating in the middle of the garden! It is swelling everything around it!',
    'The whole garden has a heart now, and it is pumping life into every bloom and fungus!',
  ],
  blossomGarden: [
    'Their garden has stopped dying entirely! Everything they plant just keeps on growing!',
    'A garden that never withers, every bloom outlasting the last. Endless!',
    'The whole field has turned deathless and fertile. Nothing they grow ever fades!',
  ],
  blossomFlora: [
    'Deathflowers everywhere, keeping every bloom from ever wilting. A garden that will not die!',
    'Look at those killing blossoms holding the whole garden in place. Nothing decays now!',
    'They have seeded the field with deathflowers. Their garden is locked in full bloom!',
  ],
  blossomSeed: [
    'A seed has been planted, and it is about to erupt! One more breath and the whole thing blooms!',
    'Something is waiting to burst into flower down there. Any moment now!',
    'They have sown a seed primed to explode into bloom. The garden is about to double!',
  ],
  // ---- universal ----
  nearDeath: [
    "They're hanging on by a thread! I can hardly watch!",
    "One clean hit ends it now. My heart can't take this!",
    'On their knees and still refusing to fall. Incredible.',
    'A whisper from defeat, and they will not go down!',
  ],
  comeback: [
    'Back from the brink! Where did that come from?!',
    'Written off a breath ago, and now look at them!',
    'Nobody claws back from that. Nobody! And yet here we are!',
    'They were finished, and they just tore up the ending!',
  ],
  bigBarrier: [
    "Look at that shield of qi. Nothing's getting through!",
    'Guard layered on guard. Good luck cracking that open.',
    "They've built a fortress of qi around themselves. Impenetrable!",
    "You could throw a mountain at that guard and it'd hold.",
  ],
  highToxicity: [
    "They're drowning in their own poison and still standing!",
    'That much venom would floor a bull. How are they upright?',
    'They are pushing the poison to its very edge. One step from ruin.',
    'Any more of that in their veins and it turns on them. What a gamble!',
  ],
};

/** Announcer play-by-play when nothing special stands out: the fight simply grinds on. Framed
 *  as the battle wearing on, never as a numbered round. */
export const COMBAT_ROUND_LINES: string[] = [
  "The battle's still raging, and neither one will yield!",
  'This is turning into a real slugfest!',
  'Stamina alone will decide this one now!',
  'Neither of them gives an inch! What a war!',
  "They're trading blow for blow and loving it!",
  "This fight has teeth. Nobody's backing down!",
  'The pace is brutal, and still they climb!',
  'Toe to toe, and neither blinks!',
  "A war of endurance now. Who's got more left?",
  "The whole platform's shaking with it. Relentless!",
  "They're feeling for a weakness, and finding none!",
  'Deadlocked, and something has to give!',
  'Sheer will is holding both of them up now!',
];

/** Generic combat-watching idle chatter, the fallback when nothing specific fits. */
export const COMBAT_GENERIC: string[] = [
  "I can't look away from this one.",
  'Best matchup of the day, hands down.',
  'They are both giving everything they have.',
  'Whoever wins this earned it the hard way.',
  'My knuckles are white just watching.',
  'This is the fight I paid to see.',
  "I've forgotten to breathe twice already.",
  'Two cultivators, one platform, no mercy. Perfect.',
  "You couldn't script a bout better than this.",
  "I don't care who wins, I just don't want it to end.",
  'The skill on display down there is unreal.',
  "This one's going straight into the festival stories.",
  "My heart's in my throat and it isn't even my fight.",
  "Whatever they paid the fighters, it wasn't enough.",
];

/** The player's bout ended (fills {player}). */
export const COMBAT_VICTORY: string[] = [
  'THAT IS IT! {player} takes it! Listen to this crowd!',
  '{player} stands tall! What a performance!',
];
export const COMBAT_DEFEAT: string[] = [
  '{player} falls! A valiant run ends here.',
  "It's over. {player} gave us everything. Head high!",
];

// Crowd chatter once the bout is already WON, reacting to the finish rather than a fight still
// in progress. Used by the idle-chatter crowd after the player takes the win.
export const COMBAT_WON_CHATTER: string[] = [
  "That's the finish everyone came to see!",
  'Did you see how they closed it out?',
  "I'm hoarse, and I'd lose my voice again for that.",
  'They fought like they already knew how it ended.',
  'Put that one in the festival records.',
  "I've got chills and the bout's already done.",
  'Half the stands are still on their feet.',
  "That's a name worth remembering.",
  'They made it look easy at the very end.',
  'Money well spent. What a bout to win.',
];

// Crowd chatter once the player has LOST, reacting to the run that just ended.
export const COMBAT_LOST_CHATTER: string[] = [
  'So close. My heart goes out to them.',
  'They pushed the favourite to the very edge.',
  'What a run that was while it lasted.',
  "I didn't see that ending coming.",
  'They walk out with their head high, and rightly so.',
  "That's the kind of loss people still talk about.",
  'Beaten, and they still made the winner work for every inch.',
  "I'd pay to watch that fighter again tomorrow.",
];
