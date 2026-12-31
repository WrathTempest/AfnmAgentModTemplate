import { cloneDeep } from 'lodash';
import { RootState } from '../../..';
import { CombatStep } from '../../../../types/event';
import { createPlayerCombatEntity } from '../../../../util/createPlayerCombatEntity';
import { getAllPartyMembers } from '../../../../util/isCharacterInParty';
import { handleEnemySetup } from './handleEnemySetup';
import { handleFollowingCharacterBuff } from './handleFollowingCharacterBuff';
import {
  buildEmpathyPresence,
  getManifestationVisuals,
} from '../../../../data/manifestation/manifestationBuffs';
import {
  ASPECT_MAX,
  EMPATHY_COMPANION_COOLDOWN_MONTHS,
  EMPATHY_COMPANION_TRIGGER_CHANCE,
} from '../../../../data/life/manifestationAspects';
import { t } from '../../../../util/translation';
import { invalidateEntityHash } from '../../../../util/combatEntityHash';
import type { CombatEntity } from '../../../../types/entity';

export const handleCombat = (
  state: RootState,
  nextEvent: CombatStep,
  flags: Record<string, number>,
) => {
  // Use player with optional figment party member (handled by createPlayerCombatEntity)
  state.combat.player = state.player.player;
  state.combat.playerState = createPlayerCombatEntity(
    state.player.player,
    state.breakthrough,
    flags,
  );
  state.combat.playerState.buffs.push(...state.gameEvent.eventBuffs);

  // Environmental debuffs (e.g. Shugou Chasm) hit lifeform companions too (issue #9582).
  for (const partyMember of state.combat.playerState.party ?? []) {
    partyMember.buffs.push(...state.gameEvent.eventBuffs);
  }

  if (!nextEvent.soloOnly) {
    if (state.gameEvent.teamUpOverride) {
      state.combat.playerState.buffs.push(state.gameEvent.teamUpOverride);
    }

    if (
      Boolean(getAllPartyMembers(state.characters).length || state.expedition?.team?.length) &&
      !nextEvent.isSpar
    ) {
      handleFollowingCharacterBuff(state, state.characters, state.combat.playerState, flags);
    }
  }

  // Manifestation empathy companion buff. Only joins wandering-monster combat
  // encountered while exploring, never arena/spar/story fights. It rolls a
  // chance to apply per eligible event so the lifeform's presence feels magical
  // rather than guaranteed, and applies a cooldown once it joins so it does not
  // accompany every fight. Distance between the player and the wandering
  // manifestation is intentionally ignored.
  const manifestation = state.breakthrough.lifeFlourishing?.manifestation;
  if (
    manifestation &&
    manifestation.empathy >= ASPECT_MAX &&
    manifestation.empathyCompanionCooldown <= 0 &&
    nextEvent.fromExploration &&
    !nextEvent.isSpar &&
    !nextEvent.soloOnly &&
    Math.random() < EMPATHY_COMPANION_TRIGGER_CHANCE
  ) {
    const visuals = getManifestationVisuals(state.breakthrough.lifeFlourishing, flags);
    if (visuals) {
      state.combat.playerState.buffs.push({
        ...buildEmpathyPresence(visuals),
        stacks: 1,
      });
      manifestation.empathyCompanionCooldown = EMPATHY_COMPANION_COOLDOWN_MONTHS;
    }
  }

  if (nextEvent.playerBuffs) {
    const playerBuffs = nextEvent.playerBuffs;
    const applyBuffs = (entity: CombatEntity) => {
      const buffs = entity.buffs;
      for (const buff of playerBuffs) {
        const index =
          buff.canStack && !buff.allowMultipleInstances
            ? buffs.findIndex((existing) => existing.name === buff.name)
            : -1;
        if (index < 0) {
          buffs.push({ ...buff });
        } else {
          buffs[index] = {
            ...buffs[index],
            stacks: Math.min(buffs[index].stacks + buff.stacks, buff.maxStacks ?? Infinity),
          };
        }
      }
      invalidateEntityHash(entity);
    };

    applyBuffs(state.combat.playerState);
    // Player buffs also apply to the manifested figment fighting beside the player.
    for (const partyMember of state.combat.playerState.party ?? []) {
      applyBuffs(partyMember);
    }
  }

  if (nextEvent.bgm) {
    state.combat.customBgm = nextEvent.bgm;
  }

  handleEnemySetup(state, nextEvent, flags);

  state.combat.isSpar = nextEvent.isSpar;

  state.gameEvent.textHistory.push({
    text: `&gt; <i style="color: grey">${t('Combat', undefined, 'screenLabel')}...</i>`,
    sfx: 'Text',
  });

  state.combat.eventStateSnapshot = cloneDeep(state.gameEvent);
};
