/** Formats a value for the code view. It never throws. */
export function formatValue(value: unknown): string {
  if (typeof value === 'string') return value;
  // JSON calls the replacer with the parent as `this`, so the stack holds the
  // path to the current value, and only a value on that path is a cycle.
  const holders: unknown[] = [];
  const path: unknown[] = [];
  try {
    const json = JSON.stringify(
      value,
      function (this: unknown, _key: string, item: unknown) {
        if (typeof item === 'bigint') return `${item}n`;
        if (typeof item !== 'object' || item === null) return item;
        while (holders.length > 0 && holders[holders.length - 1] !== this) {
          holders.pop();
          path.pop();
        }
        if (path.includes(item)) return '[Circular]';
        const out =
          item instanceof Map
            ? Object.fromEntries(item)
            : item instanceof Set
              ? [...item]
              : item instanceof Error
                ? { name: item.name, message: item.message }
                : item;
        holders.push(out);
        path.push(item);
        return out;
      },
      2,
    );
    if (json !== undefined) return json;
  } catch {
    // A getter or `toJSON` threw. Fall back to the plain text below.
  }
  try {
    return String(value);
  } catch {
    return Object.prototype.toString.call(value);
  }
}
