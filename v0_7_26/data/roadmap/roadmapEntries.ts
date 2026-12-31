/**
 * The player-facing roadmap.
 *
 * This file is hand-authored and is the ONLY place roadmap copy is written. Nothing
 * reaches the game unless it has an entry here, so the private board can keep its
 * shorthand titles and unreleased-content names without any risk of them leaking.
 *
 * This file is the list. Everything written here appears on the mountain, and an entry
 * starts out ahead in the mist. The nightly job pushes each `id` onto the `Roadmap`
 * single-select field of the GitHub project board; tag cards with that option and the
 * same job works out whether the entry has become underway or shipped. An entry with no
 * tagged cards stays ahead. Moving or renaming a card never touches this file.
 *
 * Array order is mountain order, lowest first. It also becomes the order of the options
 * in the board's dropdown, so the two always read the same way round.
 *
 * `name` and `description` are picked up automatically by the translation extractor.
 * Keep them short; every edit costs a pass through thirteen languages.
 */

export interface RoadmapEntry {
  /** Becomes an option on the board's `Roadmap` single-select field, until it ships. */
  id: string;
  /** Player-facing name. Extracted for translation. */
  name: string;
  /** One or two plain sentences on what this means for the player. Extracted for translation. */
  description: string;
  /**
   * The release this went out in. Setting it declares the entry shipped outright, with no
   * board data needed, and retires its option from the board's `Roadmap` dropdown so the
   * list of options does not grow for the life of the game.
   *
   * Leave it unset while work is live: the generator records when the last of an entry's
   * cards reaches Done, and the version resolves from that. Set it once the work is out,
   * to correct a resolved version, or to backfill anything that shipped before the
   * roadmap existed.
   */
  shippedIn?: string;
}

export const roadmapEntries: RoadmapEntry[] = [
  {
    id: 'steam-release',
    name: 'Steam Early Access Launch',
    description: 'Launched on Steam Early Access.',
    shippedIn: '0.6.15',
  },
  {
    id: 'darkmode',
    name: 'Dark Mode',
    description: 'Dark mode theme for the game UI.',
    shippedIn: '0.6.16',
  },
  {
    id: 'combat-animations',
    name: 'Combat Animations',
    description: 'Combat animations for players and enemies.',
    shippedIn: '0.6.19',
  },
  {
    id: 'herb-garden',
    name: 'Better Herb Garden',
    description:
      'Improved herb garden, into a grid with new crafting opportunities and more intuitive design.',
    shippedIn: '0.6.20',
  },
  {
    id: 'blossom-rework',
    name: 'Blossom Rework',
    description:
      'Reworked blossom school, with new blossom types, fungal techniques, and more interesting variety of techniques.',
    shippedIn: '0.6.21',
  },
  {
    id: 'better-manuals',
    name: 'Better Manuals',
    description: 'Reworked manuals, with complete styles, lore, and wider ranges of techniques.',
    shippedIn: '0.6.22',
  },
  {
    id: 'cloud-rework',
    name: 'Cloud Rework',
    description:
      'Reworked cloud school. Unique storm aspects. Greater technique variety. Even better scaling.',
    shippedIn: '0.6.28',
  },
  {
    id: 'weapon-rework',
    name: 'Weapon Rework',
    description:
      'Reworked weapon school. Better puppets and dancing weapons. More interesting techniques. More options for scaling.',
    shippedIn: '0.6.40',
  },
  {
    id: 'jiaohua-romance',
    name: 'Jiaohua Romance',
    description:
      'Jiaohua Lin becomes romanceable, with the most indepth one yet. Multiple paths, loads of events, and a more spicy climax.',
    shippedIn: '0.6.46',
  },
  {
    id: 'art-overhaul',
    name: 'Art Overhaul',
    description: 'Art overhauled with a new model, improving consistency, style, hands, and more.',
    shippedIn: '0.6.50',
  },
  {
    id: 'challenge-board',
    name: 'Challenge Board',
    description:
      'Patreon challenge board, to allow patreon subscribers to register their characters for others to fight.',
    shippedIn: '0.6.51',
  },
  {
    id: 'fist-rework',
    name: 'Fist Rework',
    description:
      'Rework of of the fist school to be more dynamic, with a focus on stacking burst, crits, and temporary health.',
    shippedIn: '0.6.56',
  },
  {
    id: 'expeditions',
    name: 'Expeditions',
    description:
      'Enter the remains of another world alongside an expedition team and extract rare resources.',
    shippedIn: '0.6.59',
  },
  {
    id: 'jade-forest',
    name: 'Jade Forest',
    description:
      'Explore to the far east to the vast Jade Forest, and the Jade Serpent sect that reigns there.',
    shippedIn: '0.6.59',
  },
  {
    id: 'formation-puzzles',
    name: 'Formation Puzzles',
    description: 'Build, maintain, and break formations with an actual puzzle.',
    shippedIn: '0.6.59',
  },
  {
    id: 'blood-rework',
    name: 'Blood Rework',
    description: 'Rework of of the blood school to fully embrace corruption and life sacrifice.',
    shippedIn: '0.6.62',
  },
  {
    id: 'lf-part1',
    name: 'Life Flourishing',
    description:
      'Allow breaking through into the Life Flourishing realm. This is the first part of the content, with the breakthrough, main mechanics, items, and more.',
    shippedIn: '0.7.0',
  },
  {
    id: 'combat-ui',
    name: 'Combat Readability',
    description: 'Cleaned up the combat UI to be more streamlined, and take up less screen space.',
    shippedIn: '0.7.1',
  },
  {
    id: 'harmony-crafting',
    name: 'Sublime Crafting Rework',
    description:
      'Rework sublime crafting to make the harmony a choice instead of fixed. Quality has specific effects per harmony, and new harmony types are available.',
    shippedIn: '0.7.5',
  },
  {
    id: 'better-research',
    name: 'Better Research',
    description:
      'Reworked Vault of Infinite Reflections to be a queue based research system, with harmony augements to accelerate it.',
    shippedIn: '0.7.6',
  },
  {
    id: 'tournament-overhaul',
    name: 'Tournament Overhaul',
    description:
      'Better tournaments. A crowd that reacts to you. More exciting enemy builds. Choices and stories that play out throughout.',
  },
  {
    id: 'more-soul-shards',
    name: 'More Soul Shards',
    description: 'More soul shards scattered around the world to delve.',
  },
  {
    id: 'sect-system',
    name: 'Sect System Part 1',
    description: 'More in-depth Nine Mountain Sect. Sect promotions. Better missions.',
  },
  {
    id: 'sect-system-2',
    name: 'Sect System Part 2',
    description:
      'Further Sect System. The ability to become an Elder and manage your own disciples. Inter-sect competitions. Sect wars',
  },
  {
    id: 'breakthrough-choices',
    name: 'Better Breakthroughs',
    description:
      'More decisions for minor breakthroughs. More exciting Body Forging and Meridian Opening breakthrough mechanics. And just more options throughout.',
  },
  {
    id: 'merchant-guild',
    name: 'The Merchant Guild & Economy',
    description:
      'A merchant guild to join, and a world economy to go with it. Regional pricing, supply and demand, and lucrative contracts and deals to make your fortune off.',
  },
  {
    id: 'companion-bonds',
    name: 'Deeper Bonds',
    description:
      'More romance options, including new characters, new and extended romances for existing characters. Also companion stories / quests to flesh out their arcs.',
  },
  {
    id: 'hard-mode',
    name: 'Hard Mode',
    description:
      'Apocalypse (Hard) mode for the game, featuring selectable challenges to increase difficulty, and threshold-based rewards for taking on harder versions of the world.',
  },
  {
    id: 'rework-intro',
    name: 'Improved Introduction / Tutorial',
    description:
      'A reworked introduction for the game, easing the player into the mechanics steadily. Including options for the mundane breakthough.',
  },
  {
    id: 'fishing',
    name: 'Fishing',
    description: "Who doesn't love to fish?",
  },
  {
    id: 'ws-part1',
    name: 'World Shaping',
    description:
      'The World Shaping realm, with its core mechanics, items, techniques, events, and more.',
  },
];
