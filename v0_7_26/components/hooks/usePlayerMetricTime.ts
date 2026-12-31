import { useEffect, useMemo, useRef } from 'react';
import { dominantSchool } from '../../screens/combat/useCombatCommentary';
import { techniqueMap } from '../../data/techniques/techniques';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import type { ScreenType } from '../../types/GameScreen';
import {
  addMetric,
  maxMetric,
  recordPlayedDay,
  recordPuzzleTime,
  startMetricClock,
} from '../../util/playerMetrics';

function strongestSchool(affinities: RootState['player']['player']['affinities']) {
  if (!affinities) return 'none';
  let top = 0;
  let school = 'none';
  for (const [name, strength] of Object.entries(affinities)) {
    if (name === 'none' || strength < top || strength <= 0) continue;
    school = strength === top ? 'mixed' : name;
    top = strength;
  }
  return school;
}

export function usePlayerMetricTime(screen: ScreenType) {
  const affinities = useSelector((s: RootState) => s.player.player.affinities);
  const school = useMemo(() => strongestSchool(affinities), [affinities]);
  const stances = useSelector((s: RootState) => s.player.player.stances);
  const loadoutSchool = useMemo(
    () =>
      dominantSchool(
        stances.flatMap((stance) =>
          stance.techniques.flatMap((name) => {
            const technique = techniqueMap[name];
            return technique ? [technique] : [];
          }),
        ),
      ),
    [stances],
  );
  const inHouse = useSelector((s: RootState) => s.house.inHouse);
  const room = useSelector((s: RootState) => s.crafting.inCraftingRoom);
  const puppet = useSelector(
    (s: RootState) =>
      !!s.combat.pendingGuidanceTrial ||
      s.combat.combatVictoryFlag?.flag.startsWith('trainingGround-'),
  );
  const depth = useSelector((s: RootState) => s.gameEvent.flags?.chasmLoops ?? 0);
  const character = useSelector((s: RootState) => s.newGame.realmJourney?.characterKey);
  const puzzle = useSelector((s: RootState) => {
    const active = s.formationPuzzle?.active;
    // A puzzle already in progress in an older save predates attempt IDs.
    return active && (active.attemptId ?? 'legacy-' + active.flagPrefix);
  });
  const lastAttempt = useRef<{ character: string; id: string } | undefined>(undefined);
  useEffect(() => {
    if (depth > 0) maxMetric('deepestShugouDive', depth);
  }, [depth]);
  useEffect(() => {
    if (screen === 'newgame') return;
    return startMetricClock((ms, at) => {
      recordPlayedDay(at);
      addMetric('screenMs/' + screen, ms, at);
      addMetric('playtimeByMonthMs/' + (new Date(at).getMonth() + 1), ms, at);
      addMetric('equippedTechniqueSchoolMs/' + loadoutSchool, ms, at);
      addMetric('highestAffinitySchoolMs/' + school, ms, at);
      if (screen === 'cultivation' && inHouse) addMetric('cultivationRoomMs', ms, at);
      if (screen === 'crafting' && room === false) addMetric('craftingOutsideRoomMs', ms, at);
      if (screen === 'combat' && puppet) addMetric('puppetCombatMs', ms, at);
      if (depth > 0 && (screen === 'event' || screen === 'combat')) {
        addMetric('shugouChasmMs', ms, at);
      }
    });
  }, [screen, school, loadoutSchool, room, puppet, depth, inHouse]);
  useEffect(() => {
    if (!puzzle && character && lastAttempt.current?.character === character) {
      recordPuzzleTime({ ...lastAttempt.current, finished: true });
      lastAttempt.current = undefined;
    }
    if (screen !== 'formationPuzzle' || !puzzle || !character) return;
    const attempt = { character, id: puzzle };
    lastAttempt.current = attempt;
    return startMetricClock((ms, at) => recordPuzzleTime({ ...attempt, ms, at }));
  }, [screen, puzzle, character]);
}
