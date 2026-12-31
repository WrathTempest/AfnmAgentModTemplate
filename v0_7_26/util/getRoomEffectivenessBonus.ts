interface RoomEffectivenessSource {
  otherRoomEffectBonus?: number;
}

/** Returns the strongest finite bonus rooms grant to other rooms. */
export const getRoomEffectivenessBonus = (
  rooms: readonly (RoomEffectivenessSource | undefined)[],
): number => {
  const bonuses = rooms
    .map((room) => room?.otherRoomEffectBonus ?? 0)
    .filter(Number.isFinite);

  return Math.max(0, ...bonuses);
};
