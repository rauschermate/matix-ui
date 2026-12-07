export interface StackFrame {
  /** The line as written, without the indent. */
  raw: string;
  /** False for a line that is not a frame. It shows as it is. */
  parsed: boolean;
  fn?: string;
  file?: string;
  line?: number;
  column?: number;
  async?: boolean;
  /** A frame in `node_modules`, in the runtime, or without a position. */
  internal: boolean;
}

export interface ParsedStack {
  /** The error class, for example `TypeError`. Empty when the first line has none. */
  type?: string;
  /** The text after the type. It can have several lines. */
  message: string;
  frames: StackFrame[];
}

// `at fn (location)`, `at location`, and `at async fn (location)`.
const V8 = /^at (?:(async) )?(?:(.+?) \((.+)\)|(.+))$/;
// `fn@location:line:column`, the format of Firefox and Safari.
const AT_SIGN = /^(?:(async)\*)?([^@]*)@(.+):(\d+):(\d+)$/;
const POSITION = /^(.*?)(?::(\d+))?(?::(\d+))?$/;
const TYPE = /^(?:Uncaught )?([A-Z_$][\w$.]*(?: \[[^\]]+\])?)(?::\s?([\s\S]*))?$/;
const INTERNAL = /[\\/]node_modules[\\/]|^(?:node|bun|ext):|^internal[\\/]/;

const toNumber = (value?: string) => (value === undefined ? undefined : Number(value));

function frame(
  raw: string,
  fn: string | undefined,
  file: string,
  line?: number,
  column?: number,
  async?: boolean,
): StackFrame {
  return {
    raw,
    parsed: true,
    fn: fn || undefined,
    file,
    line,
    column,
    async,
    internal: line === undefined || INTERNAL.test(file),
  };
}

function parseFrame(raw: string): StackFrame | null {
  const v8 = V8.exec(raw);
  if (v8) {
    let location = v8[3] ?? v8[4];
    // `eval at outer (file:1:2), <anonymous>:3:4`: the last part is the position.
    if (location.startsWith('eval at ')) location = location.slice(location.lastIndexOf(', ') + 2);
    const [, file, line, column] = POSITION.exec(location)!;
    // A bare `at text` with no position is prose, for example a message line.
    if (v8[4] !== undefined && line === undefined && !/^(?:<.+>|native)$/.test(file)) return null;
    return frame(raw, v8[2], file, toNumber(line), toNumber(column), !!v8[1]);
  }
  const at = AT_SIGN.exec(raw);
  if (at) return frame(raw, at[2], at[3], Number(at[4]), Number(at[5]), !!at[1]);
  return null;
}

/**
 * Splits a stack trace into the error type, the message, and the frames.
 * Lines before the first frame are the message. A line after it that is not
 * a frame stays in the list as it is.
 */
export function parseStack(trace: string): ParsedStack {
  const header: string[] = [];
  const frames: StackFrame[] = [];
  for (const source of trace.replace(/\r\n?/g, '\n').split('\n')) {
    const raw = source.trim();
    const parsed = raw ? parseFrame(raw) : null;
    if (parsed) frames.push(parsed);
    else if (frames.length === 0) header.push(source);
    else if (raw) frames.push({ raw, parsed: false, internal: false });
  }

  const text = header.join('\n').trim();
  const [first, ...more] = text.split('\n');
  const match = TYPE.exec(first);
  if (!match) return { message: text, frames };
  return { type: match[1], message: [match[2] ?? '', ...more].join('\n').trim(), frames };
}
