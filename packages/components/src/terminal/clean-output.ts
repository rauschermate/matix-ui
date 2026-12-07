// CSI sequences (colors, cursor moves), OSC sequences (titles, links),
// character set picks, and the other two-byte escapes.
// oxlint-disable-next-line no-control-regex -- escape codes are control characters
const ANSI = /\x1b(?:\[[0-?]*[ -/]*[@-~]|\][^\x07\x1b]*(?:\x07|\x1b\\)|[()][0-9A-Za-z]|[0-~])/g;

/**
 * Removes ANSI escape codes, and applies each carriage return the way a
 * terminal does: the text after it writes over the start of the line.
 */
export function cleanOutput(text: string): string {
  return text
    .replace(ANSI, '')
    .replace(/\r+\n/g, '\n')
    .split('\n')
    .map((line) => line.split('\r').reduce((shown, next) => next + shown.slice(next.length), ''))
    .join('\n');
}
