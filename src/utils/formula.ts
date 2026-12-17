// Lightweight Excel-compatible cell reference & formula engine for mobile tables

export function columnIndexToLabel(index: number): string {
  let label = '';
  let n = index;
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

export function parseCellRef(ref: string): {row: number; col: number} | null {
  const match = ref.trim().toUpperCase().match(/^([A-Z]+)(\d+)$/);
  if (!match) return null;
  const colStr = match[1];
  const rowNum = parseInt(match[2], 10) - 1;
  if (rowNum < 0) return null;

  let col = 0;
  for (let i = 0; i < colStr.length; i++) {
    col = col * 26 + (colStr.charCodeAt(i) - 64);
  }
  col -= 1;
  return {row: rowNum, col};
}

function expandRange(rangeStr: string, rows: string[][], visited: Set<string>): number[] {
  const parts = rangeStr.split(':').map((p) => p.trim());
  if (parts.length === 1) {
    const pos = parseCellRef(parts[0]);
    if (!pos) return [];
    const val = evaluateCellNumeric(pos.row, pos.col, rows, visited);
    return val === null ? [] : [val];
  }
  if (parts.length !== 2) return [];

  const start = parseCellRef(parts[0]);
  const end = parseCellRef(parts[1]);
  if (!start || !end) return [];

  const rMin = Math.min(start.row, end.row);
  const rMax = Math.max(start.row, end.row);
  const cMin = Math.min(start.col, end.col);
  const cMax = Math.max(start.col, end.col);

  const values: number[] = [];
  for (let r = rMin; r <= rMax; r++) {
    for (let c = cMin; c <= cMax; c++) {
      const val = evaluateCellNumeric(r, c, rows, visited);
      if (val !== null) {
        values.push(val);
      }
    }
  }
  return values;
}

function evaluateCellNumeric(
  row: number,
  col: number,
  rows: string[][],
  visited: Set<string>
): number | null {
  if (row < 0 || row >= rows.length) return null;
  if (col < 0 || col >= (rows[row]?.length ?? 0)) return null;
  const display = evaluateCellDisplay(rows[row][col] ?? '', rows, new Set(visited), `${row}:${col}`);
  if (display === '' || display.startsWith('#')) return null;
  const num = Number(display.replace(/,/g, ''));
  return Number.isFinite(num) ? num : null;
}

function safeEvalArithmetic(expr: string): number {
  // Strip any unexpected characters for safe arithmetic evaluation
  if (!/^[\d.+\-*/()\s]+$/.test(expr)) {
    throw new Error('Invalid expression');
  }
  // Tokenize and evaluate using recursive descent parser (no eval/Function needed)
  let pos = 0;
  const s = expr.replace(/\s+/g, '');

  function parseExpression(): number {
    let val = parseTerm();
    while (pos < s.length && (s[pos] === '+' || s[pos] === '-')) {
      const op = s[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parseFactor();
    while (pos < s.length && (s[pos] === '*' || s[pos] === '/')) {
      const op = s[pos++];
      const right = parseFactor();
      if (op === '*') val *= right;
      else {
        if (right === 0) throw new Error('DIV/0');
        val /= right;
      }
    }
    return val;
  }

  function parseFactor(): number {
    if (s[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (s[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (s[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (s[pos] === ')') pos++;
      return val;
    }
    const start = pos;
    while (pos < s.length && /[\d.]/.test(s[pos])) {
      pos++;
    }
    if (start === pos) throw new Error('Syntax');
    const num = Number(s.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('NaN');
    return num;
  }

  const result = parseExpression();
  if (pos !== s.length) throw new Error('Trailing');
  return result;
}

export function evaluateCellDisplay(
  rawValue: string,
  rows: string[][],
  visited: Set<string> = new Set(),
  currentKey?: string
): string {
  const trimmed = rawValue.trim();
  if (!trimmed.startsWith('=')) return rawValue;

  if (currentKey) {
    if (visited.has(currentKey)) return '#REF!';
    visited.add(currentKey);
  }

  const formulaBody = trimmed.slice(1).trim();
  if (!formulaBody) return '';

  try {
    // Replace function calls like SUM(A1:A5), AVG(B2:B4), COUNT(A1:C3), MIN(...), MAX(...)
    const withFunctions = formulaBody.replace(
      /\b(SUM|AVG|AVERAGE|MIN|MAX|COUNT)\s*\(([^)]+)\)/gi,
      (_, fnName: string, argsStr: string) => {
        const argParts = argsStr.split(',').map((a) => a.trim()).filter(Boolean);
        const nums: number[] = [];
        for (const part of argParts) {
          if (part.includes(':')) {
            nums.push(...expandRange(part, rows, visited));
          } else {
            const ref = parseCellRef(part);
            if (ref) {
              const v = evaluateCellNumeric(ref.row, ref.col, rows, visited);
              if (v !== null) nums.push(v);
            } else {
              const lit = Number(part);
              if (Number.isFinite(lit)) nums.push(lit);
            }
          }
        }
        const upper = fnName.toUpperCase();
        if (upper === 'COUNT') return String(nums.length);
        if (nums.length === 0) return '0';
        if (upper === 'SUM') return String(nums.reduce((a, b) => a + b, 0));
        if (upper === 'AVG' || upper === 'AVERAGE') {
          return String(nums.reduce((a, b) => a + b, 0) / nums.length);
        }
        if (upper === 'MIN') return String(Math.min(...nums));
        if (upper === 'MAX') return String(Math.max(...nums));
        return '0';
      }
    );

    // Replace remaining cell references like A1, B12
    const withCells = withFunctions.replace(/\b([A-Z]+\d+)\b/gi, (match) => {
      const ref = parseCellRef(match);
      if (!ref) return '0';
      const val = evaluateCellNumeric(ref.row, ref.col, rows, visited);
      return val === null ? '0' : String(val);
    });

    const result = safeEvalArithmetic(withCells);
    if (!Number.isFinite(result)) return '#ERR!';
    return Number.isInteger(result) ? String(result) : Number(result.toFixed(2)).toString();
  } catch (err) {
    if (err instanceof Error && err.message === 'DIV/0') return '#DIV/0!';
    return '#ERR!';
  }
}

export function tableToCsv(rows: string[][]): string {
  return rows
    .map((row, rIdx) =>
      row
        .map((cell, cIdx) => {
          const val = evaluateCellDisplay(cell, rows, new Set(), `${rIdx}:${cIdx}`);
          const escaped = val.replace(/"/g, '""');
          return /[",\n]/.test(escaped) ? `"${escaped}"` : escaped;
        })
        .join(',')
    )
    .join('\n');
}
