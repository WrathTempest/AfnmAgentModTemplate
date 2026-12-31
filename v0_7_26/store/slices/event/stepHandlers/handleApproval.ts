import { RootState } from '../../..';
import { ApprovalStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import { addCharacterApproval } from '../../charactersSlice';
import { applyManifestationRewardBonus } from '../../../../util/manifestationBonuses';

export const handleApproval = (
  state: RootState,
  nextEvent: ApprovalStep,
  flags: Record<string, number>,
) => {
  const raw = Math.floor(evalExpWithCatch(nextEvent.amount, flags, 1));
  const { total, bonus, name } = applyManifestationRewardBonus(state, raw);
  const approvalVal = raw > 0 ? total : raw;
  state.characters = { ...state.characters };
  addCharacterApproval(state.characters, nextEvent.character, approvalVal);

  if (approvalVal >= 0) {
    const suffix =
      bonus > 0
        ? t(' (+<num>{bonus}</num> from {name})', { bonus, name })
        : '';
    state.gameEvent.textHistory.push({
      text:
        t('+{approvalVal} {character} approval.', {
          approvalVal: `<num>${approvalVal}</num>`,
          character: nextEvent.character,
        }) + suffix,
      sfx: 'Reputation',
      approval: { character: nextEvent.character, amount: approvalVal },
    });
  } else {
    state.gameEvent.textHistory.push({
      text: t('{approvalVal} {character} approval.', {
        approvalVal: `<num>${approvalVal}</num>`,
        character: nextEvent.character,
      }),
      sfx: 'Text',
      approval: { character: nextEvent.character, amount: approvalVal },
    });
  }
};
