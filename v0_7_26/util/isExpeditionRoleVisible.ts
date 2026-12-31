import { MemberRole } from '../types/expedition';

export const expeditionExplainedFlag = 'heavenlySwordExpeditionExplainedEventStarted';

export const isExpeditionRoleVisible = (
  role: MemberRole | undefined,
  flags: Record<string, number>,
): role is MemberRole => {
  if (!role) return false;
  return Boolean(flags[expeditionExplainedFlag]);
};
