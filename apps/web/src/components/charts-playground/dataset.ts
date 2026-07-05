interface DatasetVar {
  /** Local variable name, e.g. `'revenue'`. */
  name: string;
  /** The live data array backing the chart's demo — numbers/strings only, no Dates. */
  data: unknown[];
}

function serializePrimitive(value: unknown): string {
  return typeof value === 'string' ? `'${value}'` : String(value);
}

function serializeArray(data: unknown[]): string {
  const isObjectArray = data.length > 0 && typeof data[0] === 'object' && data[0] !== null;
  if (!isObjectArray) {
    return `[${data.map(serializePrimitive).join(', ')}]`;
  }
  const rows = (data as Record<string, unknown>[]).map((item) => {
    const entries = Object.entries(item).map(
      ([key, value]) => `${key}: ${serializePrimitive(value)}`,
    );
    return `  { ${entries.join(', ')} },`;
  });
  return `[\n${rows.join('\n')}\n]`;
}

/**
 * Renders `const name = [...];` declarations from the playground's live data
 * arrays, so the Code tab can never drift from the chart actually rendered.
 * Each group is printed back-to-back; a blank line separates groups.
 */
export function renderDataset(groups: DatasetVar[][]): string {
  return groups
    .map((group) =>
      group.map(({ name, data }) => `const ${name} = ${serializeArray(data)};`).join('\n'),
    )
    .join('\n\n');
}
