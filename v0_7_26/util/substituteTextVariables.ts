import { PlayerEntity } from '../types/entity';

export const substituteTextVariables = (
  text: string,
  player: PlayerEntity,
  flags: Record<string, number>,
): string => {
  // Match gender placeholders like {brother/sister} or translated versions like {ชาย/หญิง}
  // Uses Unicode \p{L} for letters and \p{M} for combining marks (needed for Thai, Vietnamese, etc.)
  const regex = /\{[\p{L}\p{M}'\-\s]*\/[\p{L}\p{M}'\-\s]*\}/gu;
  while (true) {
    const matches = text.match(regex);
    if (!matches) {
      break;
    }

    for (const match of matches) {
      const [first, second] = match.slice(1, -1).split('/');
      text = text.replace(match, player.sex === 'male' ? first : second);
    }
  }

  if (text.includes('{')) {
    Object.entries(flags).forEach(([key, value]) => {
      text = text.replaceAll(`{${key}}`, '' + value);
    });
  }

  const forename = player.forename.trim();
  const surname = player.surname.trim();
  // Case-insensitive match so {Forename}, {forename}, {FORENAME} all resolve to the player's name.
  // Prevents capitalized placeholders (e.g. from mistyped source text or LLM-translated content)
  // from leaking through into the rendered output.
  return text
    .replaceAll(/\{forename\}/gi, forename)
    .replaceAll(/\{surname\}/gi, surname || forename)
    .replaceAll(/\{fullname\}/gi, surname ? forename + ' ' + surname : forename);
};
