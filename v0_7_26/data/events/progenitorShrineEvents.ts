import { EventStep, elementToName } from '../../types';
import { ChoiceStepChoice } from '../../types/event';
import { realmToName } from '../../types/realm';
import { TechniqueElement, techniqueElements } from '../../types/element';
import { EnemyEntity } from '../../types/entity';
import { musicMap } from '../audio/music';
import { t, tr } from '../../util/translation';
import { ruGongEcho, ruGongEchoVI } from '../monsters/progenitorEchoes/ruGongEcho';
import { dongTiangEcho, dongTiangEchoVI } from '../monsters/progenitorEchoes/dongTiangEcho';
import { yingMeihuaEcho, yingMeihuaEchoVI } from '../monsters/progenitorEchoes/yingMeihuaEcho';
import { diaoGianEcho, diaoGianEchoVI } from '../monsters/progenitorEchoes/diaoGianEcho';
import { teJinshuEcho, teJinshuEchoVI } from '../monsters/progenitorEchoes/teJinshuEcho';
import { luBuLinEcho, luBuLinEchoVI } from '../monsters/progenitorEchoes/luBuLinEcho';
import { heartbloodBlast } from '../techniques/blood/spirit/heartbloodBlast';
import { sanguineRestoration } from '../techniques/blood/spirit/sanguineRestoration';
import { floweringSpores } from '../techniques/blossom/spirit/floweringSpores';
import { trueRippleStance } from '../techniques/fist/spirit/trueRippleStance';
import { focusEnergy } from '../techniques/fist/spirit/focusEnergy';
import { stormfront } from '../techniques/cloud/spirit/stormfront';
import { howlingShroud } from '../techniques/cloud/spirit/howlingShroud';
import { forgeUnstableBlademaster } from '../techniques/weapon/spirit/forgeUnstableBlademaster';
import { polarizingCatalyst } from '../techniques/weapon/spirit/polarizingCatalyst';
import { descendingStar } from '../techniques/celestial/spirit/descendingStar';
import { stellarAttunement } from '../techniques/celestial/spirit/stellarAttunement';
import { Buff } from '../../types/buff';
import { ruGongChosenV, ruGongChosenVI } from '../destinies/ruGongChosen';
import { tiangChosenV, tiangChosenVI } from '../destinies/tiangChosen';
import { meihuaChosenV, meihuaChosenVI } from '../destinies/meihuaChosen';
import { diaoGianChosenV, diaoGianChosenVI } from '../destinies/diaoGianChosen';
import { jinshuChosenV, jinshuChosenVI } from '../destinies/jinshuChosen';
import { luBuLinChosenV, luBuLinChosenVI } from '../destinies/luBuLinChosen';
import { heartbeatEcho } from '../techniques/blood/spirit/6/droplet/heartbeatEcho';
import { invocationOfGore } from '../techniques/blood/spirit/6/droplet/invocationOfGore';
import { fungalHeart } from '../techniques/blossom/spirit/6/droplet/fungalHeart';
import { floralExplosion } from '../techniques/blossom/spirit/6/droplet/floralExplosion';
import { taowuStance } from '../techniques/fist/spirit/6/taowuStance';
import { goldenSeInfusion } from '../techniques/fist/spirit/6/goldenSeInfusion';
import { stormAscension } from '../techniques/cloud/spirit/6/stormAscension';
import { frozenStorm } from '../techniques/cloud/spirit/6/frozenStorm';
import { mastercraftersIntuition } from '../techniques/weapon/spirit/6/mastercraftersIntuition';
import { soulbondedGuardian } from '../techniques/weapon/spirit/6/soulbondedGuardian';
import { frozenStarsTechnique } from '../techniques/celestial/spirit/6/droplet/frozenStars';
import { refusalToFall } from '../techniques/celestial/spirit/6/droplet/refusalToFall';
import { genericOldMan } from '../characters/genericOldMan';
import { crystalsVMap, crystalsVIMap } from '../items/technique/crystal';
import { progenitorSashRecipes } from '../items/recipes/clothing/progenitorSashRecipes';
import { progenitorInsigniaRecipes } from '../items/recipes/talisman/progenitorInsigniaRecipes';
import { shardsVMap } from '../items/technique/shard';
import { trueBloodAdherent } from '../items/trophies/trueBloodAdherent';
import { trueBlossomAdherent } from '../items/trophies/trueBlossomAdherent';
import { trueFistAdherent } from '../items/trophies/trueFistAdherent';
import { trueCloudAdherent } from '../items/trophies/trueCloudAdherent';
import { trueWeaponAdherent } from '../items/trophies/trueWeaponAdherent';
import { trueCelestialAdherent } from '../items/trophies/trueCelestialAdherent';
import { eternalGarden } from '../techniques/blossom/spirit/eternalGarden';
import { progenitorEchoRealmQualificationSteps } from '../encounters/progenitorEchoRealmQualification';

const blessingOfRuGong: Buff = {
  name: 'Blessing of Ru Gong',
  icon: shardsVMap.blood.icon,
  canStack: true,
  stats: {
    bloodBoost: { value: 10, stat: undefined },
  },
  stacks: 365,
};

const blessingOfDongTiang: Buff = {
  name: 'Blessing of Dong Tiang',
  icon: shardsVMap.blossom.icon,
  canStack: true,
  stats: {
    blossomBoost: { value: 10, stat: undefined },
  },
  stacks: 365,
};

const blessingOfYingMeihua: Buff = {
  name: 'Blessing of Ying Meihua',
  icon: shardsVMap.fist.icon,
  canStack: true,
  stats: {
    fistBoost: { value: 10, stat: undefined },
  },
  stacks: 365,
};

const blessingOfDiaoGian: Buff = {
  name: 'Blessing of Diao Gian',
  icon: shardsVMap.cloud.icon,
  canStack: true,
  stats: {
    cloudBoost: { value: 10, stat: undefined },
  },
  stacks: 365,
};

const blessingOfTeJinshu: Buff = {
  name: 'Blessing of Te Jinshu',
  icon: shardsVMap.weapon.icon,
  canStack: true,
  stats: {
    weaponBoost: { value: 10, stat: undefined },
  },
  stacks: 365,
};

const blessingOfLuBuLin: Buff = {
  name: 'Blessing of Lu Bu Lin',
  icon: shardsVMap.celestial.icon,
  canStack: true,
  stats: {
    celestialBoost: { value: 10, stat: undefined },
  },
  stacks: 365,
};

type EchoTrialRealm = 'pillarCreation' | 'lifeFlourishing';
type EchoElement = Exclude<TechniqueElement, 'none'>;

interface EchoTrialTier {
  enemy: EnemyEntity;
  techniques: string[];
  destiny: string;
  defeatedFlag: string;
  openIntro: string;
  pureIntro: string;
  victoryText: string;
  /** When the pure trial has its own victory lead-in; defaults to victoryText. */
  pureVictoryText?: string;
  openVictorySpeech: string;
  pureVictorySpeech: string;
  defeat: string;
}

interface ProgenitorEchoConfig {
  element: EchoElement;
  bgm: string[];
  adherent: string;
  tiers: Record<EchoTrialRealm, EchoTrialTier>;
}

const echoTrialCosts: Record<EchoTrialRealm, number> = {
  pillarCreation: 150000,
  lifeFlourishing: 600000,
};

const echoTrialPillarCreationBeginsSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'Bowing at the attendants that come to take your spirit stones and slot them into the formation, you slowly shuffle forward before finally standing in the awakening chamber yourself. With a flash your stones crumble into dust, and with one more overwhelming pulse of qi, a figure forms in the air before you.',
  },
  {
    kind: 'text',
    text: 'A shimmering form coalesces before you, barely more than an impression of a person that is long since gone. You get a faint sense that it is watching you, studying you, judging you. You must prove yourself if you wish to earn its respect.',
  },
];

const echoTrialLifeFlourishingBeginsSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'The old man holds your gaze for a long moment, then signals the attendants with two raised fingers. They set down their work and begin hauling extra crates of spirit stones from beneath the table, packing them into the outer grooves of the formation, ring after ring beyond the ones already laid.',
  },
  {
    kind: 'text',
    text: 'Standing in the awakening chamber, you watch the attendants step back off the platform. With a flash the packed rings of spirit stones crumble into dust, and with one long pulse of qi that you feel through the soles of your feet, a figure forms in the air before you.',
  },
  {
    kind: 'text',
    text: 'The figure that forms above the platform presses down on the whole chamber. Dust lifts off the stones and hangs in a slow ring around its feet, the lantern flames lean away from it along the length of the hall, and when its gaze settles on you your knees dip a fraction and you lock them straight. You must prove yourself if you wish to earn its respect.',
  },
];

const echoTrialBeginsSteps: Record<EchoTrialRealm, EventStep[]> = {
  pillarCreation: echoTrialPillarCreationBeginsSteps,
  lifeFlourishing: echoTrialLifeFlourishingBeginsSteps,
};

const declineEchoTrialChoice: ChoiceStepChoice = {
  text: `"No, not this time."`,
  children: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: genericOldMan.name,
              pose: 'bowing',
              text: `"Of course, senior. The shrine is yours to wander."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: genericOldMan.name,
              pose: 'smiling',
              text: `"Of course. Then, feel free to look around."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'exit',
    },
  ],
};

const pureTrialBuff = (element: EchoElement): Buff => {
  const stats: NonNullable<Buff['stats']> = {};
  for (const other of techniqueElements) {
    if (other !== element) {
      stats[`${other}Disabled`] = { value: 1, stat: undefined };
    }
  }
  return {
    name: `Trial of Pure ${elementToName[element]} Mastery`,
    displayName: tr('Trial of Pure {element} Mastery', {
      element: tr(elementToName[element], undefined, 'element'),
    }),
    icon: crystalsVMap[element].icon,
    canStack: false,
    stats,
    stacks: 1,
  };
};

const echoTrialVictorySteps = (
  config: ProgenitorEchoConfig,
  realm: EchoTrialRealm,
  pure: boolean,
): EventStep[] => {
  const tier = config.tiers[realm];
  // Beating the lifeFlourishing echo also grants the pillarCreation tier techniques,
  // so a player who clears the harder fight doesn't need to redo the easier one for techniques.
  const lowerTierTechniques =
    realm === 'lifeFlourishing' ? config.tiers.pillarCreation.techniques : [];
  const lowerTierRealm: EchoTrialRealm | undefined =
    realm === 'lifeFlourishing' ? 'pillarCreation' : undefined;
  const recipeRealms = lowerTierRealm ? [realm, lowerTierRealm] : [realm];
  return [
    {
      kind: 'text',
      text: pure ? (tier.pureVictoryText ?? tier.victoryText) : tier.victoryText,
    },
    {
      kind: 'speech',
      character: tier.enemy.name,
      text: pure ? tier.pureVictorySpeech : tier.openVictorySpeech,
    },
    ...lowerTierTechniques.map((technique): EventStep => ({
      kind: 'unlockTechnique',
      technique,
    })),
    ...tier.techniques.map((technique): EventStep => ({
      kind: 'unlockTechnique',
      technique,
    })),
    ...[...progenitorSashRecipes, ...progenitorInsigniaRecipes]
      .filter(
        (recipe) =>
          recipeRealms.includes(recipe.realm as EchoTrialRealm) &&
          recipe.ingredients.some(
            ({ item }) =>
              item.name === crystalsVMap[config.element].name ||
              item.name === crystalsVIMap[config.element].name,
          ),
      )
      .map((recipe): EventStep => ({
        kind: 'addRecipe',
        recipe: recipe.name,
      })),
    ...(pure
      ? ([
          {
            kind: 'destiny',
            destiny: tier.destiny,
          },
          {
            kind: 'addItem',
            item: {
              name: config.adherent,
            },
            amount: '1',
          },
        ] as EventStep[])
      : []),
    ...progenitorEchoRealmQualificationSteps(realm),
    {
      kind: 'flag',
      flag: tier.defeatedFlag,
      value: '1',
      global: true,
    },
  ];
};

const echoTrialCombatStep = (
  config: ProgenitorEchoConfig,
  realm: EchoTrialRealm,
  pure: boolean,
): EventStep => {
  const tier = config.tiers[realm];
  return {
    kind: 'combat',
    enemies: [tier.enemy],
    bgm: config.bgm,
    soloOnly: true,
    playerBuffs: pure ? [pureTrialBuff(config.element)] : undefined,
    victory: echoTrialVictorySteps(config, realm, pure),
    defeat: [
      {
        kind: 'text',
        text: tier.defeat,
      },
    ],
  };
};

const echoTrialChoice = (config: ProgenitorEchoConfig, realm: EchoTrialRealm): ChoiceStepChoice => {
  const tier = config.tiers[realm];
  return {
    text: tr('Challenge the echo at the {realmToName_realm_} realm', {
      realmToName_realm_: realmToName[realm],
    }),
    condition: {
      kind: 'money',
      amount: echoTrialCosts[realm],
    },
    children: [
      ...echoTrialBeginsSteps[realm],
      {
        kind: 'money',
        amount: `-${echoTrialCosts[realm]}`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Challenge the echo in open combat',
            children: [
              {
                kind: 'text',
                text: tier.openIntro,
              },
              echoTrialCombatStep(config, realm, false),
            ],
          },
          {
            text: tr(`Accept the trial of pure <elem>{elementName}</elem> mastery`, {
              elementName: t(elementToName[config.element], {}, 'element'),
            }),
            children: [
              {
                kind: 'text',
                text: tier.pureIntro,
              },
              echoTrialCombatStep(config, realm, true),
            ],
          },
        ],
      },
    ],
  };
};

// Ordered by festival year: (year - 1066) % 6 indexes into this array.
const progenitorEchoConfigs: ProgenitorEchoConfig[] = [
  {
    element: 'blood',
    bgm: musicMap.ProgenitorRuGong,
    adherent: trueBloodAdherent.name,
    tiers: {
      pillarCreation: {
        enemy: ruGongEcho,
        techniques: [heartbloodBlast.name, sanguineRestoration.name],
        destiny: ruGongChosenV.name,
        defeatedFlag: 'ruGongEchoDefeated',
        openIntro:
          'You step forward with confidence, ready to face the echo with all your techniques and abilities.',
        pureIntro: `You bow formally to the echo. "I seek to prove my dedication to the <elem>${elementToName['blood']}</elem> path alone, great progenitor. Let me face you with only your teachings as my guide." The echo's eyes flare with approval, before it surges forward and attacks.`,
        victoryText:
          "Your last strike cracks the echo's form open, but it lurches through the damage and closes the distance between you.",
        openVictorySpeech:
          'Its voice reaches you as it fades, qi dissipating into the wind. "If you reach ... Flourishing, the ... start forming. I killed everyone who ... and I would kill you too."',
        pureVictorySpeech:
          'Its voice reaches you as it fades, qi dissipating into the wind. "You are ... enough to be dangerous now. When I was alive I would have ... you for that. The ... form in anyone who reaches ... Flourishing. Everyone."',
        defeat:
          'You feel disappointment radiate from the echo as you fall. The spiritual energies recede, and you are left with only the lingering taste of defeat.',
      },
      lifeFlourishing: {
        enemy: ruGongEchoVI,
        techniques: [heartbeatEcho.name, invocationOfGore.name],
        destiny: ruGongChosenVI.name,
        defeatedFlag: 'ruGongEchoVIDefeated',
        openIntro:
          'You set your feet on the warm stone of the platform. The echo rolls its shoulders once, and the ring of dust around its feet snaps outward across the chamber as it comes for you.',
        pureIntro: `You bow to the towering echo and pledge yourself to the <elem>${elementToName['blood']}</elem> path alone. Its eyes flare crimson at the pledge, the pressure around it doubles until your shoulders bend under the weight, and it surges forward.`,
        victoryText:
          'Your final strike tears the echo open from shoulder to hip. It pulls its form back together around the wound and walks the last three steps to stand over you.',
        pureVictoryText:
          'Your final strike tears the echo open from shoulder to hip. It closes a fist over the wound, holds its form together around it, and inclines its head to you.',
        openVictorySpeech:
          'Its voice reaches you as it fades, qi dissipating into the wind. "Your own ... will form soon. They will outlive you. Decide what they serve, before the ... decides for ..."',
        pureVictorySpeech:
          'Its voice reaches you as it fades, qi dissipating into the wind. "I had to tear ... to patch ..., but it is fading. The wound worsens, and soon ... tear all apart. Beware."',
        defeat:
          'The echo closes the distance and the chamber tilts away from you. You wake on a bench in the outer hall, an attendant holding a bitter draught to your lips, your robes stiff with your own dried blood.',
      },
    },
  },
  {
    element: 'blossom',
    bgm: musicMap.ProgenitorDongTiang,
    adherent: trueBlossomAdherent.name,
    tiers: {
      pillarCreation: {
        enemy: dongTiangEcho,
        techniques: [eternalGarden.name, floweringSpores.name],
        destiny: tiangChosenV.name,
        defeatedFlag: 'dongTiangEchoDefeated',
        openIntro:
          'The echo appears like a gentle spring breeze made manifest, flowers blooming in its wake. You step forward with confidence, ready to face the spirit with all your techniques and abilities.',
        pureIntro: `You bow deeply to the echo, petals swirling around you. "I seek to prove my dedication to the <elem>${elementToName['blossom']}</elem> path alone, revered progenitor. Let me face you with only your eternal wisdom as my guide." The echo's form brightens with luminous flowers before it gracefully advances.`,
        victoryText: "The echo's outline dims and it reaches for your hands.",
        openVictorySpeech:
          'Its voice comes through as its form dissolves, warmth bleeding from the outline. "You have good roots. The ... sects are still out there, grinding ... into fuel. Protect what grows in you."',
        pureVictorySpeech:
          'Its voice comes through as its form dissolves, warmth bleeding from the outline. "I sealed something in the ... before I ascended. The ... wanted it. The formation only opens for the ... and I did not know if one would come."',
        defeat:
          'The echo tends to you like a wounded flower. "Growth requires patience, young one. Return when your roots run deeper." The blossoms wither, and the echo disappears.',
      },
      lifeFlourishing: {
        enemy: dongTiangEchoVI,
        techniques: [fungalHeart.name, floralExplosion.name],
        destiny: tiangChosenVI.name,
        defeatedFlag: 'dongTiangEchoVIDefeated',
        openIntro:
          'Petals thicken around the platform until the air tastes of pollen, and the echo steps through them toward you, roots cracking the stones wherever its feet land.',
        pureIntro: `You bow low while petals settle across your shoulders, and pledge yourself to the <elem>${elementToName['blossom']}</elem> path alone. Light spreads through the echo in slow rings, every flower in its outline opening at once as it glides toward you.`,
        victoryText:
          'The echo sinks to one knee as its outline loosens into drifting petals, and it reaches out and closes both hands around yours with the last of its warmth.',
        pureVictoryText:
          'The echo sinks to one knee as its outline loosens into drifting petals, and it closes both hands around yours and holds them while it fades.',
        openVictorySpeech:
          'Its voice comes through as its form dissolves, warmth bleeding from the outline. "The thing I buried is a ... of the world\'s first ... The ... sects have hunted it since before I ascended. Keep them from ..."',
        pureVictorySpeech:
          'Its voice comes through as its form dissolves, warmth bleeding from the outline. "I sealed a fragment behind the ... The first ... wanted it. Stop ... before he can take the ... of ... seat."',
        defeat:
          'Vines catch you as you fall and lower you to the platform, and the perfume of crushed petals follows you down into the dark. You wake in the outer hall with flower sap dressing the worst of your wounds.',
      },
    },
  },
  {
    element: 'fist',
    bgm: musicMap.ProgenitorYingMeihua,
    adherent: trueFistAdherent.name,
    tiers: {
      pillarCreation: {
        enemy: yingMeihuaEcho,
        techniques: [trueRippleStance.name, focusEnergy.name],
        destiny: meihuaChosenV.name,
        defeatedFlag: 'yingMeihuaEchoDefeated',
        openIntro:
          'The echo stands before you in perfect martial stance, its form radiating disciplined power. You step forward with confidence, ready to test your skills against the martial essence.',
        pureIntro: `You perform the formal martial salute with perfect precision. "I seek to prove my dedication to the <elem>${elementToName['fist']}</elem> path alone, honoured master. Let me face you with only your teachings flowing through my body and spirit." The echo's stance shifts with approval before it strikes.`,
        victoryText:
          "Your last hit sends cracks through the echo's outline, but its eyes are already on your stance, not the damage.",
        openVictorySpeech:
          'Its outline shatters but the voice carries, golden qi scattering from every crack. "I pulled the ... arts from the ... beasts. They are ... things. They will change in your hands if you let them. I built the ... so you would have someone to show you how."',
        pureVictorySpeech:
          'Its outline shatters but the voice carries, golden qi scattering from every crack. "I watched the ... beasts until I could draw what they had into a form your body can hold. That is what the ... arts are. You carried them through this and they held. I built the ... for people like you. Pass them on."',
        defeat:
          'The echo helps you to your feet with gentle strength. "Discipline comes through perseverance. Train harder, and return when your foundation is unshakeable." The echo dissolves back into qi.',
      },
      lifeFlourishing: {
        enemy: yingMeihuaEchoVI,
        techniques: [taowuStance.name, goldenSeInfusion.name],
        destiny: meihuaChosenVI.name,
        defeatedFlag: 'yingMeihuaEchoVIDefeated',
        openIntro:
          'The echo settles into a stance you have seen carved on the walls of training halls, and the gold of its qi deepens until the whole chamber glows with it. It beckons you forward with two fingers.',
        pureIntro: `You give the formal martial salute and pledge yourself to the <elem>${elementToName['fist']}</elem> path alone. The echo returns the salute with fist against palm, and the boom of the contact rolls around the chamber as it comes for you.`,
        victoryText:
          'The echo straightens out of its stance, golden qi bleeding from the cracks your last blow left across its chest, and it salutes you with fist against palm.',
        pureVictoryText:
          'The echo straightens out of its stance, golden qi bleeding from the cracks your last blow left across its chest, and it bows to you, deep and slow.',
        openVictorySpeech:
          'Its outline shatters but the voice carries, golden qi scattering from every crack. "Yours have grown ... I never gave them. Good. The arts remember the ... they were drawn from. Pass them on ..."',
        pureVictorySpeech:
          'Its outline shatters but the voice carries, golden qi scattering from every crack. "You fought me with ... arts, refined past my ... That is what they are for. Take a ... of the creator. Make them better than ..."',
        defeat:
          'The final blow lifts you off your feet, and the echo catches you by the collar and sets you down on the platform steps, and its form releases into the array as the attendants reach you.',
      },
    },
  },
  {
    element: 'cloud',
    bgm: musicMap.ProgenitorDiaoGian,
    adherent: trueCloudAdherent.name,
    tiers: {
      pillarCreation: {
        enemy: diaoGianEcho,
        techniques: [stormfront.name, howlingShroud.name],
        destiny: diaoGianChosenV.name,
        defeatedFlag: 'diaoGianEchoDefeated',
        openIntro:
          'The echo appears amid swirling winds and storm clouds, its form shifting like mist. You step forward with confidence, ready to dance with the storm itself.',
        pureIntro: `You spread your arms wide and let the winds carry you into a formal bow. "I seek to prove my dedication to the <elem>${elementToName['cloud']}</elem> path alone, wandering progenitor. Let me face you with only the freedom of the skies as my weapon." The echo's laughter becomes a howling gale as it surges forward.`,
        victoryText:
          'The echo stops fighting before you land the final blow, its attention already elsewhere.',
        openVictorySpeech:
          'The voice drifts down from somewhere above as the echo thins into the air. "The ... is broken. I went into the ... and I could not fix it. No one has."',
        pureVictorySpeech:
          'The voice drifts down from somewhere above as the echo thins into the air. "The ... arts carried me into the ... where I saw the ... breaking apart. I could not fix it. And all is lost."',
        defeat:
          'The echo\'s laughter becomes a gentle breeze. "The wind cannot be caught by force alone. Learn to move with it, not against it. Return when you understand flow." The storm clouds dissipate.',
      },
      lifeFlourishing: {
        enemy: diaoGianEchoVI,
        techniques: [stormAscension.name, frozenStorm.name],
        destiny: diaoGianChosenVI.name,
        defeatedFlag: 'diaoGianEchoVIDefeated',
        openIntro:
          'Churning cloud swallows the ceiling of the chamber, and the pressure drops until your ears pop. Somewhere inside the storm, the echo is laughing.',
        pureIntro: `You let the wind take your sleeves as you bow, and pledge yourself to the <elem>${elementToName['cloud']}</elem> path alone. The echo answers with laughter that comes from every direction at once, and the storm folds in around you both.`,
        victoryText:
          'The storm falls still all at once, and your final blow passes through a form already thinning into the high air above the platform.',
        openVictorySpeech:
          'The voice drifts down from somewhere above as the echo thins into the air. "I left ... in the ... to slow the breaking. They are failing in the order I set them. Someone must go higher than ..."',
        pureVictorySpeech:
          'The voice drifts down from somewhere above as the echo thins into the air. "I bought the world ... with everything I had. If the ... ever carries you that high, finish ..."',
        defeat:
          'The storm slams you flat against the platform and holds you there until your vision closes in. You come to with rain still dripping from the chamber lanterns and an attendant fanning air back into your lungs.',
      },
    },
  },
  {
    element: 'weapon',
    bgm: musicMap.ProgenitorTeJinshu,
    adherent: trueWeaponAdherent.name,
    tiers: {
      pillarCreation: {
        enemy: teJinshuEcho,
        techniques: [forgeUnstableBlademaster.name, polarizingCatalyst.name],
        destiny: jinshuChosenV.name,
        defeatedFlag: 'teJinshuEchoDefeated',
        openIntro:
          'The echo manifests in gleaming metal and whirring mechanisms, weapons orbiting around its form. You step forward with confidence, ready to prove your worth against the forge-spirit.',
        pureIntro: `You kneel before the echo with formal reverence, hands positioned as if holding an invisible blade. "I seek to prove my dedication to the <elem>${elementToName['weapon']}</elem> path alone, master of the forge. Let me face you with only the steel and spirit you taught us to unite." The echo's weapons gleam with approval before forming a deadly formation.`,
        victoryText:
          "The echo's weapons dissolve and its outline begins to thin, but it pauses to study you before it goes.",
        openVictorySpeech:
          'The voice comes through sharp even as the echo breaks apart, metallic qi ringing. "I ... every cultivator who reached ... Flourishing. The ... were going to end everything. It had to be done and I did it. Spend your strength on the ... below you, or you are no different from the ones I ..."',
        pureVictorySpeech:
          'The voice comes through flat and measured even as the echo breaks apart, metallic qi ringing. "The ... arts are tools. I left the ... in the ... because my ... could not fight. The ... waves will come back and what I built there will not hold forever."',
        defeat:
          'The echo\'s weapons return to its side. "A blade must be forged in fire before it can cut true. Return when your will has been tempered by greater trials." The metallic form fades away.',
      },
      lifeFlourishing: {
        enemy: teJinshuEchoVI,
        techniques: [mastercraftersIntuition.name, soulbondedGuardian.name],
        destiny: jinshuChosenVI.name,
        defeatedFlag: 'teJinshuEchoVIDefeated',
        openIntro:
          'Weapons assemble themselves out of the array light, rank after rank, until the air above the platform bristles with edges. The echo raises one hand, and every blade swings to face you.',
        pureIntro: `You kneel with your hands shaped around an invisible hilt and pledge yourself to the <elem>${elementToName['weapon']}</elem> path alone. Every blade hanging in the air swings to point at you, and the echo steps forward through their ranks.`,
        victoryText:
          'The orbiting weapons drop and ring against the platform one after another, and the echo stands among them with its gaze fixed on you while its outline comes apart along inscribed seams.',
        pureVictoryText:
          'The echo sinks to one knee before you and closes both hands around an invisible hilt, just as you did before the trial. As it bows to you, every blade in the air dips with it.',
        openVictorySpeech:
          'The voice comes through sharp even as the echo breaks apart, metallic qi ringing. "My ... was neccessary. Only through the ... weak, those without ... ascend, can the end ... Steel your heart, for ... done."',
        pureVictorySpeech:
          'The voice comes through flat and measured even as the echo breaks apart, metallic qi ringing. "There is a path that may lead to ... Aligning your soul with ..., you may ... restore ... pillar. The ... was on ..., but he cannot ... succeed."',
        defeat:
          'A blade finds the gap in your guard and the platform comes up to meet you. You wake bandaged in the outer hall, your weapons stacked on the bench beside you.',
      },
    },
  },
  {
    element: 'celestial',
    bgm: musicMap.ProgenitorLuBuLin,
    adherent: trueCelestialAdherent.name,
    tiers: {
      pillarCreation: {
        enemy: luBuLinEcho,
        techniques: [descendingStar.name, stellarAttunement.name],
        destiny: luBuLinChosenV.name,
        defeatedFlag: 'luBuLinEchoDefeated',
        openIntro:
          'The echo appears wreathed in starlight, its presence making the very air shimmer with cosmic power. You step forward with confidence, ready to face the guardian of celestial mysteries.',
        pureIntro: `You assume the formal court position of deepest respect, starlight reflecting in your eyes. "I seek to prove my dedication to the <elem>${elementToName['celestial']}</elem> path alone, Celestial Emperor. Let me face you with only the cosmic wisdom you granted mortalkind." The echo's stellar aura intensifies before it assumes a battle stance.`,
        victoryText: "The echo's light fades to a faint glow. It does not look surprised.",
        openVictorySpeech:
          'The voice is barely audible as the last of the light dies. "Each of us held a ... the Origin ... I left mine in the ... for whoever ... next."',
        pureVictorySpeech:
          'The voice is barely audible as the last of the light dies. "I saw what lies past the ... and I built the ... to prepare whoever came next. Each of us held a ... of the Origin ... and mine is waiting there. All six are."',
        defeat:
          'The echo\'s stellar radiance dims to a gentle glow. "The cosmos is vast, and its secrets require great wisdom. Return when you have gazed deeper into the firmament\'s mysteries." The starlight fades.',
      },
      lifeFlourishing: {
        enemy: luBuLinEchoVI,
        techniques: [frozenStarsTechnique.name, refusalToFall.name],
        destiny: luBuLinChosenVI.name,
        defeatedFlag: 'luBuLinEchoVIDefeated',
        openIntro:
          'The chamber dims as the echo pulls the lantern light into itself, and constellations wheel across the ceiling in patterns strange to you. It descends to the platform trailing stellar fire.',
        pureIntro: `You take the formal court position of deepest respect and pledge yourself to the <elem>${elementToName['celestial']}</elem> path alone. The constellations overhead halt mid-wheel, and the echo descends from among them with starlight pooling in its palms.`,
        victoryText:
          'The starlight wreathing the echo gutters down to a single point above its brow, and it regards you steadily while the dark closes in around the last of the light.',
        openVictorySpeech:
          'The voice is barely audible as the last of the light dies. "I travelled the ... and saw how this ends. A ... is enough to ascend, and too little to ... Mine waits in my ... All six do."',
        pureVictorySpeech:
          'The voice is barely audible as the last of the light dies. "My ... is a curriculum, built for the one who comes after all of ... It can be ... Gather the ... and finish what we could ..."',
        defeat:
          'Starlight floods the chamber until everything whites out. You come back to yourself kneeling on the platform with frost melting out of your hair, the echo already returned into the array.',
      },
    },
  },
];

const progenitorEchoChallengeStep: EventStep = {
  kind: 'conditional',
  branches: progenitorEchoConfigs.map((config, index) => ({
    condition: `(year - 1066) % 6 == ${index}`,
    children: [
      {
        kind: 'choice',
        choices: [
          echoTrialChoice(config, 'pillarCreation'),
          echoTrialChoice(config, 'lifeFlourishing'),
          declineEchoTrialChoice,
        ],
      },
    ],
  })),
};

export const venerateCurrentProgenitorSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'Your breath catches as the Progenitor Shrine emerges from the morning mist, six towering memorial tablets radiating such concentrated power that your meridians ache in response. Fellow pilgrims move like ghosts through the sacred space, their whispered prayers creating a symphony of devotion that mingles with the ethereal hum of formation arrays.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: "Challenge the progenitor's echo",
        showCondition: 'yearMonth == 11',
        children: [
          {
            kind: 'text',
            text: 'Qi stands thick in the air as you enter the shrine, one of many making the pilgrimage to honour and learn from the progenitors. Formations pulse with energy, channelling it all to manifest the gathered remnants of those that came before.',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'realm >= lifeFlourishing',
                children: [
                  {
                    kind: 'speech',
                    character: genericOldMan.name,
                    text: `He sets down the offerings he was arranging and turns to face you fully. "Your presence honours this shrine, senior. Do you wish to challenge the progenitor's echo?"`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: genericOldMan.name,
                    pose: 'smiling',
                    text: `"Welcome, seeker of knowledge. Do you wish to challenge the progenitor's echo?"`,
                  },
                ],
              },
            ],
          },
          progenitorEchoChallengeStep,
        ],
      },
      {
        text: 'Study the echoes of the progenitors',
        showCondition: 'yearMonth != 11', // When echoes aren't active
        children: [
          {
            kind: 'text',
            text: 'The shrine feels peaceful in these months, the memorial tablets glowing with a steady, contemplative light. Though the progenitor echoes do not manifest now, traces of their presence linger in the spiritual atmosphere. Here and there stand worshippers, lost in meditation and prayer, seeking to connect with the wisdom of the past.',
          },
          {
            kind: 'text',
            text: 'You will need to return when the qi of the world is at its peak, and the beast waves ravage the land. Only then will you be able to challenge the echoes yourself.',
          },
        ],
      },
      {
        text: 'Offer prayers for cultivation guidance',
        children: [
          {
            kind: 'text',
            text: 'You kneel before the six memorial tablets, each representing a different path of cultivation. The air shimmers with accumulated spiritual energy from countless generations of prayer. Which progenitor do you wish to invoke for their blessing?',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Pray to Ru Gong for <elem>${elementToName['blood']}</elem> mastery`,
                school: 'blood',
                children: [
                  {
                    kind: 'text',
                    text: `The obsidian tablet drinks in light. Battle scars mar its surface, each one a testament to the First's brutal ascension. You press your palm against the cold stone. "Show me the path you carved through chaos."`,
                  },
                  {
                    kind: 'text',
                    text: `Pain explodes through your meridians. Visions flood your mind, crimson qi flowing like rivers, beasts falling before unstoppable will, order born from the ashes of anarchy. The First's voice echoes: "Strength is truth. Everything else is weakness waiting to be culled." Your <elem>${elementToName['blood']}</elem> pathways burn with primal understanding.`,
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDongTiang,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfYingMeihua,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDiaoGian,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfTeJinshu,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfLuBuLin,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfRuGong,
                    amount: '9999',
                  },
                  {
                    kind: 'createBuff',
                    buff: blessingOfRuGong,
                    amount: '365',
                    persistBeyondEvent: true,
                  },
                ],
              },
              {
                text: `Pray to Dong Tiang for <elem>${elementToName['blossom']}</elem> mastery`,
                school: 'blossom',
                children: [
                  {
                    kind: 'text',
                    text: `Jade beneath your fingertips, warm as living wood. Phantom flowers bloom and wither in endless cycles across the tablet's surface. A fallen petal catches your eye. Still beautiful, even in decay. You understand.`,
                  },
                  {
                    kind: 'text',
                    text: `"Life feeds on death. Death nourishes life." You speak the words aloud, feeling their truth resonate. The air sweetens with impossible fragrances, spring rain on fresh earth, autumn leaves returning to soil. Power flows through you like sap rising in awakening trees. The <elem>${elementToName['blossom']}</elem> path opens before you, patient and eternal.`,
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfRuGong,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfYingMeihua,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDiaoGian,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfTeJinshu,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfLuBuLin,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDongTiang,
                    amount: '9999',
                  },
                  {
                    kind: 'createBuff',
                    buff: blessingOfDongTiang,
                    amount: '365',
                    persistBeyondEvent: true,
                  },
                ],
              },
              {
                text: `Pray to Ying Meihua for <elem>${elementToName['fist']}</elem> mastery`,
                school: 'fist',
                children: [
                  {
                    kind: 'text',
                    text: `Iron, polished mirror-smooth by ten thousand hands. You see your reflection distorted, imperfect. Your fist moves without thought, the formal salute, executed with mechanical precision. Still wrong. Always wrong.`,
                  },
                  {
                    kind: 'text',
                    text: `"Perfection is not a destination." The voice comes from within, or perhaps from the iron itself. "It is the eternal pursuit." Your muscles remember forms you've never learned, stances that feel like coming home. The <elem>${elementToName['fist']}</elem> path demands nothing less than everything. You give it gladly.`,
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfRuGong,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDongTiang,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDiaoGian,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfTeJinshu,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfLuBuLin,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfYingMeihua,
                    amount: '9999',
                  },
                  {
                    kind: 'createBuff',
                    buff: blessingOfYingMeihua,
                    amount: '365',
                    persistBeyondEvent: true,
                  },
                ],
              },
              {
                text: `Pray to Diao Gian for <elem>${elementToName['cloud']}</elem> mastery`,
                school: 'cloud',
                children: [
                  {
                    kind: 'text',
                    text: `Storm-glass swirls with miniature tempests. No fixed form, no permanent state. Just motion, eternal and free. You release your lantern. Watch it spiral upward, carried by winds that shouldn't exist indoors.`,
                  },
                  {
                    kind: 'text',
                    text: `"Why do you seek to bind the unbindable?" Laughter on the wind, wild and joyous. Your robes snap in phantom gales. "The <elem>${elementToName['cloud']}</elem> path goes where it wills. Follow, if you can keep up." Freedom fills your lungs like mountain air. You understand, the cage was always in your mind.`,
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfRuGong,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDongTiang,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfYingMeihua,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfTeJinshu,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfLuBuLin,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDiaoGian,
                    amount: '9999',
                  },
                  {
                    kind: 'createBuff',
                    buff: blessingOfDiaoGian,
                    amount: '365',
                    persistBeyondEvent: true,
                  },
                ],
              },
              {
                text: `Pray to Te Jinshu for <elem>${elementToName['weapon']}</elem> mastery`,
                school: 'weapon',
                children: [
                  {
                    kind: 'text',
                    text: `Bronze burns under your palm. Weapon designs flow across the surface like living blueprints, swords becoming spears becoming axes becoming things that have no names. The ceremonial blade trembles in your other hand. Eager. Hungry. It wants to be more than it is.`,
                  },
                  {
                    kind: 'text',
                    text: `"Every tool yearns for its perfect form." The words echo in your bones. Metal sings, ten thousand forges firing in harmony. Your spirit touches the blade and finds it lacking. But potential... potential burns like molten gold. The <elem>${elementToName['weapon']}</elem> path reveals itself: creation through destruction, perfection through endless reforging.`,
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfRuGong,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDongTiang,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfYingMeihua,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDiaoGian,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfLuBuLin,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfTeJinshu,
                    amount: '9999',
                  },
                  {
                    kind: 'createBuff',
                    buff: blessingOfTeJinshu,
                    amount: '365',
                    persistBeyondEvent: true,
                  },
                ],
              },
              {
                text: `Pray to Lu Bu Lin for <elem>${elementToName['celestial']}</elem> mastery`,
                school: 'celestial',
                children: [
                  {
                    kind: 'text',
                    text: `Crystal facets reflect not light, but starfields. Distant. Cold. Beautiful beyond measure. You kneel in the prescribed manner, feeling the weight of protocol, of duty, of cosmic responsibility pressing down like the vault of heaven itself.`,
                  },
                  {
                    kind: 'text',
                    text: `"The burden is eternal." No voice speaks, yet you hear. "Order against chaos. Light against the hungry dark." Stars wheel overhead though you stand indoors. Each one a responsibility, a world to protect. The <elem>${elementToName['celestial']}</elem> path stretches before you, infinite, implacable, and utterly necessary. You accept its weight.`,
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfRuGong,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDongTiang,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfYingMeihua,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfDiaoGian,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfTeJinshu,
                    amount: '9999',
                  },
                  {
                    kind: 'consumeBuff',
                    buff: blessingOfLuBuLin,
                    amount: '9999',
                  },
                  {
                    kind: 'createBuff',
                    buff: blessingOfLuBuLin,
                    amount: '365',
                    persistBeyondEvent: true,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        text: 'Leave the shrine',
        children: [
          {
            kind: 'text',
            text: 'Bowing to show your respects to the progenitors, you turn and leave the shrine behind.',
          },
        ],
      },
    ],
  },
];
