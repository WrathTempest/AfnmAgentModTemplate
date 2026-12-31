import { GameEvent, TriggeredEvent } from '../../../types';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { shenHendaGuard } from '../../characters/shenHendaGuard';
import { regenPillPlusMap } from '../../items/pills/combatPills/regenPill';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';
import { cloakOfShadows2 } from '../../quests/questFlags';

const restrictedTextAided = 'restrictedTextAided';

const restrictedTextTradeEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `In a quiet alley, you notice a tense exchange between a merchant and a young cultivator. The merchant keeps glancing over his shoulder while retrieving something from beneath his cart's false bottom.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      text: `"Please, my brother is sick. The healing techniques in the lower archives aren't strong enough. I just need—" Her words cut off as a patrol of guards rounds the corner.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Complete the exchange openly',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'lifeFlourishing',
          },
          children: [
            {
              kind: 'text',
              text: `You lift the healing text from the cart and place it in the young woman's hands. The patrol closes around you. Its captain holds the folded seizure order against his chest. When you extend your hand, he looks at the House Lin seals, then at the manual in the woman's arms. He lays the paper across your palm.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'weary',
              text: `"I was ordered to seize a street merchant, Senior {forename}." The captain withdraws to the mouth of the alley. "I was not ordered to lay hands on you."`,
            },
            {
              kind: 'text',
              text: `You set the order beneath the cart wheel. Cultivators emerge from doorways as the merchant raises the false bottom, then pulls more wrapped texts from his produce crates. The young woman carries her brother's manual through the patrol. Each guard clears her path. The empty cart rolls forward, grinding the three house seals into the stones.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'examining',
              text: `The merchant empties the compartment, revealing the broken-chain mark cut into its base. "I planned to move six books through this alley." He watches the last one disappear into a cultivator's sleeve. "You moved thirty."`,
            },
            {
              kind: 'flag',
              flag: restrictedTextAided,
              value: `${restrictedTextAided} + 1`,
              global: true,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Create a distraction',
          children: [
            {
              kind: 'text',
              text: `You deliberately knock over some wares from a nearby stall, drawing the guards' attention.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"Hey! You there! Be more careful with the merchandise!"`,
            },
            {
              kind: 'text',
              text: `When the guards finish lecturing you, both the merchant and young cultivator have vanished - but you spot a small bundle left for you.`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: regenPillPlusMap.coreFormation,
                  amount: '2',
                },
              ],
            },
            {
              kind: 'flag',
              flag: restrictedTextAided,
              value: `${restrictedTextAided} + 1`,
              global: true,
            },
          ],
        },
        {
          text: 'Warn the merchant',
          children: [
            {
              kind: 'text',
              text: `You casually walk past, muttering "Guards" under your breath. The merchant quickly closes his hidden compartment.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'worried',
              text: `"Just selling vegetables here, officers! Nothing to see!"`,
            },
            {
              kind: 'text',
              text: `After the guards pass, the merchant slips you a small reward for the warning.`,
            },
            {
              kind: 'money',
              amount: '10000',
            },
          ],
        },
        {
          text: 'Alert the guards',
          condition: {
            kind: 'reputation',
            name: shenHendaCityName,
            tier: 'respected',
          },
          children: [
            {
              kind: 'text',
              text: `You gesture to the guards, pointing out the suspicious activity. They move quickly to surround the pair.`,
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'bowing',
                      text: `"Restricted texts? You know the laws. Both of you are coming with us." He turns to you with a short bow, one hand pressed to his chest. "Senior, the city guard is grateful. I hope we haven't taken up too much of your time."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'stern',
                      text: `"Restricted texts? You know the laws. Both of you are coming with us." He gives you a quick nod. "Thank you, Senior. Good eyes."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'stern',
                      text: `"Restricted texts? You know the laws. Both of you are coming with us." Turning to you, he adds, "Thank you for your vigilance, citizen."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '2',
            },
          ],
        },
        {
          text: 'Keep walking',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${restrictedTextAided} >= 5`,
          children: [
            {
              kind: 'text',
              text: `As you turn to leave, you notice the young woman making a familiar gesture - one you've seen used by the Shadow Cloak.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smiling',
              text: `"You've helped our cause many times, friend. Remember, when the chains break..." She leaves the phrase unfinished, melting into the crowd.`,
            },
          ],
        },
      ],
    },
  ],
};

export const shadowCloakRestrictedTextTradeEncounterTrigger: TriggeredEvent = {
  event: restrictedTextTradeEncounter,
  name: 'shadowCloakRestrictedTextTradeEncounter',
  trigger: `${cloakOfShadows2} == 1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
