const parseFilterParts = (filter: string): string[] => {
  const parts: string[] = [];
  let i = 0;

  while (i < filter.length) {
    if (filter[i] === '"') {
      const end = filter.indexOf('"', i + 1);
      if (end !== -1) {
        const phrase = filter.slice(i + 1, end);
        if (phrase.length > 0) {
          parts.push(phrase);
        }
        i = end + 1;
      } else {
        // No closing quote — treat remaining characters as individual words
        const rest = filter.slice(i + 1).trim();
        for (const word of rest.split(' ')) {
          if (word.length > 0) {
            parts.push(word);
          }
        }
        break;
      }
    } else if (filter[i] === ' ') {
      i++;
    } else {
      let end = i;
      while (end < filter.length && filter[end] !== ' ' && filter[end] !== '"') {
        end++;
      }
      const word = filter.slice(i, end);
      if (word.length > 0) {
        parts.push(word);
      }
      i = end;
    }
  }

  return parts;
};

export const fuzzyMatch = (text: string, filter: string): boolean => {
  const filterParts = parseFilterParts(filter);

  let current = text;
  for (const part of filterParts) {
    if (part.length === 0) {
      continue;
    }

    const next = current.replace(part, '');

    if (next.length === current.length) {
      return false;
    }

    current = next;
  }

  return true;
};

export interface ParsedFilter {
  includes: string[];
  excludes: string[];
}

interface Term {
  text: string;
  exclude: boolean;
}

/**
 * Read one term from `filter` starting at index `i`. A '-' immediately
 * preceding the term (with no space between) marks it as an exclude; the
 * dash is stripped from the returned text. An unclosed quote returns `null`,
 * signalling the parser to stop. A bare '-' returns the `bareDash` flag so
 * the caller can simply skip it.
 */
const readTerm = (
  filter: string,
  i: number,
): { term: Term; next: number } | { bareDash: true; next: number } | null => {
  let cursor = i;
  let exclude = false;
  let bareDash = false;

  if (filter[cursor] === '-' && cursor + 1 < filter.length && filter[cursor + 1] !== ' ') {
    exclude = true;
    cursor++;
  } else if (
    filter[cursor] === '-' &&
    (cursor + 1 >= filter.length || filter[cursor + 1] === ' ')
  ) {
    bareDash = true;
    return { bareDash, next: cursor + 1 };
  }

  if (cursor >= filter.length) {
    return null;
  }

  if (filter[cursor] === '"') {
    const end = filter.indexOf('"', cursor + 1);
    if (end === -1) {
      return null;
    }
    const phrase = filter.slice(cursor + 1, end);
    return { term: { text: phrase, exclude }, next: end + 1 };
  }

  let end = cursor;
  while (end < filter.length && filter[end] !== ' ' && filter[end] !== '"') {
    end++;
  }
  return { term: { text: filter.slice(cursor, end), exclude }, next: end };
};

/**
 * Split a filter string into include and exclude terms.
 *
 * Each term is either an unquoted word or a quoted phrase. A term prefixed
 * with '-' is an exclude and the leading dash is stripped; the resulting
 * string is then forbidden anywhere in the search text. Bare '-' tokens
 * (e.g. the trailing dash in 'iron -' or the middle dash in 'iron - sword')
 * are dropped entirely so they don't silently exclude the empty string.
 */
export const parseFilter = (filter: string): ParsedFilter => {
  const includes: string[] = [];
  const excludes: string[] = [];
  let i = 0;

  while (i < filter.length) {
    if (filter[i] === ' ') {
      i++;
      continue;
    }

    const result = readTerm(filter, i);
    if (!result) {
      break;
    }
    if ('bareDash' in result) {
      i = result.next;
      continue;
    }
    if (result.term.text.length === 0) {
      i = result.next;
      continue;
    }
    if (result.term.exclude) {
      excludes.push(result.term.text);
    } else {
      includes.push(result.term.text);
    }
    i = result.next;
  }

  return { includes, excludes };
};

/**
 * Match text against a filter that supports both include and exclude terms.
 *
 * Include terms follow the same consumption semantics as {@link fuzzyMatch}:
 * each must appear in the text, considered in the order given, with matched
 * characters consumed before the next term is searched. Exclude terms
 * (prefixed with '-' in the filter) are checked with `includes`. Any hit
 * rejects the text outright.
 *
 * An empty filter matches anything.
 */
export const matchesFilter = (text: string, filter: string): boolean => {
  const { includes, excludes } = parseFilter(filter);

  // Reject eagerly on any exclude hit so the include work doesn't even
  // run for text that's going to be hidden.
  for (const excl of excludes) {
    if (text.includes(excl)) {
      return false;
    }
  }

  let current = text;
  for (const part of includes) {
    const next = current.replace(part, '');
    if (next.length === current.length) {
      return false;
    }
    current = next;
  }

  return true;
};
