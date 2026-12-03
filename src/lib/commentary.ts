export interface TextSegment {
  text: string;
  isNote: boolean;
}

/**
 * Splits a translation into plain text and explanatory notes. Parenthetical
 * insertions longer than `minNoteLength` characters are treated as tafsir notes
 * (Shayx Muhammad Sodiq's commentary); short ones are word-level clarifications.
 */
export function splitCommentary(text: string, minNoteLength = 40): TextSegment[] {
  const segments: TextSegment[] = [];
  let buffer = '';
  let depth = 0;
  let noteBuffer = '';

  const flushPlain = () => {
    if (buffer) segments.push({ text: buffer, isNote: false });
    buffer = '';
  };

  for (const char of text) {
    if (char === '(') {
      if (depth === 0) noteBuffer = '';
      depth += 1;
      noteBuffer += char;
      continue;
    }
    if (depth > 0) {
      noteBuffer += char;
      if (char === ')') {
        depth -= 1;
        if (depth === 0) {
          if (noteBuffer.length - 2 >= minNoteLength) {
            flushPlain();
            segments.push({ text: noteBuffer, isNote: true });
          } else {
            buffer += noteBuffer;
          }
          noteBuffer = '';
        }
      }
      continue;
    }
    buffer += char;
  }
  // Unbalanced parenthesis: keep whatever was collected as plain text.
  buffer += noteBuffer;
  flushPlain();
  return segments;
}

export function stripNotes(text: string, minNoteLength = 40): string {
  return splitCommentary(text, minNoteLength)
    .filter((segment) => !segment.isNote)
    .map((segment) => segment.text)
    .join('')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
