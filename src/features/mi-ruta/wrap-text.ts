const graphemes = new Intl.Segmenter("es", { granularity: "grapheme" });
const lineBreak = /\r\n|[\n\r\u2028\u2029]/u;
const whitespace = /(?<spaces>[ \t\u00A0]+)/u;
const tabs = /\t/gu;

const wrapParagraph = (
  paragraph: string,
  maxWidth: number,
  measure: (value: string) => number,
  maxLines: number
) => {
  const lines: string[] = [];
  let current = "";

  for (const token of paragraph.split(whitespace)) {
    if (measure(current + token) <= maxWidth) {
      current += token;
      continue;
    }

    if (current.trimEnd()) {
      lines.push(current.trimEnd());
      if (lines.length >= maxLines) {
        return lines;
      }
    }
    current = "";

    if (measure(token) <= maxWidth) {
      current = token.trimStart();
      continue;
    }

    // Keep emoji and combining marks together when a word must wrap.
    if (token.trim()) {
      for (const { segment } of graphemes.segment(token)) {
        if (current && measure(current + segment) > maxWidth) {
          lines.push(current);
          if (lines.length >= maxLines) {
            return lines;
          }
          current = "";
        }
        current += segment;
      }
    }
  }

  if (current.trimEnd() || lines.length === 0) {
    lines.push(current.trimEnd());
  }
  return lines;
};

export const wrapText = (
  value: string,
  maxWidth: number,
  measure: (value: string) => number,
  maxLines = Number.POSITIVE_INFINITY
) => {
  const lines: string[] = [];
  const paragraphs = value
    .normalize("NFC")
    .replaceAll(tabs, "    ")
    .split(lineBreak);

  for (const paragraph of paragraphs) {
    const wrapped = wrapParagraph(
      paragraph,
      maxWidth,
      measure,
      maxLines - lines.length
    );
    for (const line of wrapped) {
      lines.push(line);
    }
    if (lines.length >= maxLines) {
      break;
    }
  }
  return lines;
};
