const KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'new',
  'class',
  'extends',
  'import',
  'from',
  'export',
  'default',
  'as',
  'async',
  'await',
  'typeof',
  'instanceof',
  'in',
  'of',
  'yield',
  'try',
  'catch',
  'finally',
  'throw',
  'delete',
  'this',
  'super',
  'interface',
  'type',
  'enum',
  'namespace',
  'module',
  'declare',
  'public',
  'private',
  'protected',
  'readonly',
  'static',
  'abstract',
  'implements',
  'satisfies',
  'keyof',
  'infer',
  'is',
]);

const LITERALS = new Set(['true', 'false', 'null', 'undefined']);

const BUILTIN_TYPES = new Set([
  'any',
  'never',
  'unknown',
  'number',
  'string',
  'boolean',
  'object',
  'symbol',
  'bigint',
  'void',
]);

const SHELL_KEYWORDS = new Set([
  'if',
  'then',
  'else',
  'elif',
  'fi',
  'for',
  'in',
  'do',
  'done',
  'while',
  'case',
  'esac',
  'function',
  'return',
  'export',
  'npm',
  'bun',
  'yarn',
  'pnpm',
  'git',
  'cd',
  'ls',
  'cat',
  'echo',
  'curl',
  'wget',
  'mkdir',
  'rm',
  'cp',
  'mv',
  'chmod',
  'chown',
]);

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrap(cls: string, text: string): string {
  return `<span class="tok-${cls}">${escapeHtml(text)}</span>`;
}

function isIdStart(c: string): boolean {
  return /[A-Za-z_$]/.test(c);
}
function isIdCont(c: string): boolean {
  return /[A-Za-z0-9_$]/.test(c);
}
function isDigit(c: string): boolean {
  return c >= '0' && c <= '9';
}
function isWs(c: string): boolean {
  return c === ' ' || c === '\t' || c === '\n' || c === '\r';
}

function highlightJsTs(code: string): string {
  let out = '';
  let i = 0;
  const n = code.length;

  while (i < n) {
    const c = code[i];
    const c2 = code.slice(i, i + 2);

    if (c2 === '//') {
      let j = i;
      while (j < n && code[j] !== '\n') j++;
      out += wrap('com', code.slice(i, j));
      i = j;
      continue;
    }

    if (c2 === '/*') {
      let j = i + 2;
      while (j < n && code.slice(j, j + 2) !== '*/') j++;
      j = Math.min(n, j + 2);
      out += wrap('com', code.slice(i, j));
      i = j;
      continue;
    }

    if (c === "'" || c === '"' || c === '`') {
      const quote = c;
      let j = i + 1;
      while (j < n) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      out += wrap('str', code.slice(i, j));
      i = j;
      continue;
    }

    if (isDigit(c)) {
      let j = i;
      while (j < n && (isDigit(code[j]) || code[j] === '.')) j++;
      out += wrap('num', code.slice(i, j));
      i = j;
      continue;
    }

    if (isIdStart(c)) {
      let j = i;
      while (j < n && isIdCont(code[j])) j++;
      const word = code.slice(i, j);

      let p = i - 1;
      while (p >= 0 && isWs(code[p])) p--;
      const prevChar = p >= 0 ? code[p] : '';
      const prev2 = p >= 1 ? code.slice(p - 1, p + 1) : '';
      const ltPos = prev2 === '</' ? p - 1 : prevChar === '<' ? p : -1;
      let isJsxTag = false;
      if (ltPos >= 0) {
        let q = ltPos - 1;
        while (q >= 0 && isWs(code[q])) q--;
        const before = q >= 0 ? code[q] : '';
        isJsxTag = before === '' || !/[A-Za-z0-9_$)\]]/.test(before);
      }

      if (isJsxTag) {
        out += wrap('tag', word);
      } else if (KEYWORDS.has(word)) {
        out += wrap('kw', word);
      } else if (LITERALS.has(word)) {
        out += wrap('lit', word);
      } else if (BUILTIN_TYPES.has(word)) {
        out += wrap('type', word);
      } else if (/^[A-Z]/.test(word)) {
        out += wrap('type', word);
      } else {
        out += escapeHtml(word);
      }
      i = j;
      continue;
    }

    out += escapeHtml(c);
    i++;
  }

  return out;
}

function highlightShell(code: string): string {
  let out = '';
  let i = 0;
  const n = code.length;

  while (i < n) {
    const c = code[i];

    if (c === '#') {
      let j = i;
      while (j < n && code[j] !== '\n') j++;
      out += wrap('com', code.slice(i, j));
      i = j;
      continue;
    }

    if (c === "'" || c === '"') {
      const quote = c;
      let j = i + 1;
      while (j < n) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      out += wrap('str', code.slice(i, j));
      i = j;
      continue;
    }

    if (c === '$' && i + 1 < n && (isIdStart(code[i + 1]) || code[i + 1] === '{')) {
      let j = i + 1;
      if (code[j] === '{') {
        while (j < n && code[j] !== '}') j++;
        if (j < n) j++;
      } else {
        while (j < n && isIdCont(code[j])) j++;
      }
      out += wrap('var', code.slice(i, j));
      i = j;
      continue;
    }

    if (c === '-' && i + 1 < n && /[A-Za-z-]/.test(code[i + 1])) {
      let j = i;
      while (j < n && /[A-Za-z0-9-]/.test(code[j])) j++;
      out += wrap('flag', code.slice(i, j));
      i = j;
      continue;
    }

    if (isIdStart(c)) {
      let j = i;
      while (j < n && isIdCont(code[j])) j++;
      const word = code.slice(i, j);
      if (SHELL_KEYWORDS.has(word)) {
        out += wrap('kw', word);
      } else {
        out += escapeHtml(word);
      }
      i = j;
      continue;
    }

    if (isDigit(c)) {
      let j = i;
      while (j < n && (isDigit(code[j]) || code[j] === '.')) j++;
      out += wrap('num', code.slice(i, j));
      i = j;
      continue;
    }

    out += escapeHtml(c);
    i++;
  }

  return out;
}

export function highlight(code: string, lang: string = 'tsx'): string {
  const l = lang.toLowerCase();
  if (
    l === 'sh' ||
    l === 'bash' ||
    l === 'shell' ||
    l === 'yaml' ||
    l === 'yml' ||
    l === 'dockerfile'
  ) {
    return highlightShell(code);
  }
  return highlightJsTs(code);
}
