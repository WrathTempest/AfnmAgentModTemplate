import { GameEvent, TriggeredEvent } from '../../../types';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { shenHendaGuard } from '../../characters/shenHendaGuard';
import { entanglingConcoctionPlusMap } from '../../items/concoctions/entanglingConcoction';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { healingPillPlusMap } from '../../items/pills/combatPills/healingPill';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';

const nobleInspectionCount = 'nobleInspectionCount';

const nobleInspectionEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `A line of cultivators stretches from a shop entrance, where noble house guards are conducting 'routine inspections' - checking cultivation resources for 'unauthorized distribution marks.' The shopkeeper looks increasingly nervous as they rifle through his goods.`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'shouting',
      text: `"These spirit stones lack the proper house seals. Where did you acquire them?" The guard's voice carries clear accusation. "Perhaps from those Shadow Cloak dissidents?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Observe the inspection process',
          children: [
            {
              kind: 'text',
              text: `You watch as the guards methodically check each item. Their 'inspection' seems more focused on intimidation than actual verification - they're making an example of this shop.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'worried',
              text: `The shopkeeper wrings his hands. "Please, I bought these from licensed traders! I have the documentation right here—" The guard knocks the papers from his hands.`,
            },
          ],
        },
        {
          text: 'Check nearby rooftops',
          condition: {
            kind: 'socialStatistic',
            stat: 'battlesense',
            amount: 150,
          },
          children: [
            {
              kind: 'text',
              text: `Your trained eye catches movement above - dark-clad figures watching the inspection intently, but evidently unwilling to engage.`,
            },
          ],
        },
        {
          text: 'Leave immediately',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'stern',
      text: `"Until we verify the origin of these goods, we'll have to confiscate them. For public safety, you understand."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Make them prove the violation',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'lifeFlourishing',
          },
          children: [
            {
              kind: 'text',
              text: `You set the confiscation chest back on the counter and rest one hand on its lid. The captain opens it under your gaze. He unwraps the pills, empties the spirit stones onto a tray, and turns every folded license toward the light. No broken-chain mark appears. Dates, seals, and quantities match the goods beneath them.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'examining',
              text: `The captain reads the final license again, then peels the confiscation tag from the chest. "This shop is clear, Senior."`,
            },
            {
              kind: 'text',
              text: `The same red tag hangs from every handcart farther down the street. Shopkeepers emerge holding licenses against their chests. The captain looks from their papers to you, then carries the testing tray to the next cart. As each seal and quantity matches, his patrol returns another crate. Shutters rise behind them all along the row.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'offering',
              text: `The shopkeeper sets a condensed qi elixir beside your hand. "That chest carried everything I was meant to sell this season. Take one while I can still choose who receives it."`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: condensedQiElixirMap.qiCondensation,
                  amount: '1',
                },
              ],
            },
            {
              kind: 'flag',
              flag: nobleInspectionCount,
              value: `${nobleInspectionCount} + 1`,
              global: true,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '3',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Vouch for the shopkeeper',
          condition: {
            kind: 'reputation',
            name: shenHendaCityName,
            tier: 'respected',
          },
          children: [
            {
              kind: 'text',
              text: `You step forward, leveraging your reputation in the city to support the merchant's claims.`,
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
                      text: `The guard drops his hand from the shopkeeper's goods and turns to face you, giving a short nod. "Senior. Your word is sufficient. We are done here." His partner glances over, then backs off without a further word.`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'bowing',
                      text: `"Senior cultivator." The guard straightens up, tone shifting. "If you can verify these goods, that resolves the matter. We'll leave the shopkeeper to his work."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      text: `"Ah, if you can verify these goods..." The guard's tone changes immediately. "Perhaps we can expedite this inspection."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'text',
              text: `The grateful shopkeeper slips you some items after the guards leave.`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: condensedQiElixirMap.qiCondensation,
                  amount: '1',
                },
              ],
            },
            {
              kind: 'flag',
              flag: nobleInspectionCount,
              value: `${nobleInspectionCount} + 1`,
              global: true,
            },
          ],
        },
        {
          text: 'Create a false lead',
          condition: {
            kind: 'socialStatistic',
            stat: 'charisma',
            amount: 500,
          },
          children: [
            {
              kind: 'text',
              text: `You casually mention seeing suspicious activity near the south gate, drawing the guards' attention away from the shop.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'startled',
              text: `"The south gate? That matches other reports... Very well, we'll continue this inspection later."`,
            },
            {
              kind: 'text',
              text: `Once the guards leave, you notice a small package left on a nearby windowsill - a gift from unseen observers.`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: condensedQiElixirMap.qiCondensation,
                  amount: '2',
                },
              ],
            },
            {
              kind: 'flag',
              flag: nobleInspectionCount,
              value: `${nobleInspectionCount} + 1`,
              global: true,
            },
          ],
        },
        {
          text: 'Buy the items before they are confiscated',
          condition: {
            kind: 'money',
            amount: 15000,
          },
          children: [
            {
              kind: 'text',
              text: `You quickly purchase several items before they can be confiscated, providing the shop some compensation for their inevitable losses.`,
            },
            {
              kind: 'money',
              amount: '-15000',
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: healingPillPlusMap.qiCondensation,
                  amount: '3',
                },
                {
                  item: entanglingConcoctionPlusMap.qiCondensation,
                  amount: '3',
                },
              ],
            },
          ],
        },
        {
          text: 'Leave to avoid trouble',
          children: [
            {
              kind: 'text',
              text: `You decide it's best to leave the area before the situation escalates further. As you slip away, you can't shake the feeling that you're being watched...`,
            },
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
          condition: `${nobleInspectionCount} >= 3`,
          children: [
            {
              kind: 'text',
              text: `As the situation resolves, you notice a subtle mark scratched near the shop's door - a broken chain. A mark you are certain wasn't there when you first arrived at the shop. Looking around, you see the same symbol repeated on other shops in the area, each one showing the signs of a recent visit from the guards.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `The remaining customers disperse quickly, their own cultivation resources clutched tightly. No one wants to be the next target of an 'inspection.'`,
    },
  ],
};

export const shadowCloakNobleInspectionEncounterTrigger: TriggeredEvent = {
  event: nobleInspectionEncounter,
  name: 'shadowCloakNobleInspectionEncounterTrigger',
  trigger: `1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
