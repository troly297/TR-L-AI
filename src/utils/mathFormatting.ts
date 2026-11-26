// Shared LaTeX AST parser & math formatting utilities
// Used by:
// - MathText.tsx (KaTeX rendering + structured line-by-line UI layout)
// - exportWord.ts (Native Microsoft Word OMML Equation generation)
// - exportPowerPoint.ts (Structured PptxGenJS rich-text equation runs)
// - clipboardAndPrint.ts (Clean readable Unicode text fallback)

export type TextSegment =
  | { kind: 'text'; value: string }
  | { kind: 'inline-math'; tex: string }
  | { kind: 'display-math'; tex: string };

export function splitMathSegments(raw: string): TextSegment[] {
  if (!raw) return [];
  const regex = /(\$\$[\s\S]*?\$\$|\$[^\$]+?\$)/g;
  const parts = raw.split(regex);
  const segments: TextSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
      segments.push({ kind: 'display-math', tex: part.slice(2, -2).trim() });
    } else if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
      segments.push({ kind: 'inline-math', tex: part.slice(1, -1).trim() });
    } else {
      segments.push({ kind: 'text', value: part });
    }
  }
  return segments;
}

export function normalizeLatexForKatex(tex: string): string {
  if (!tex) return '';
  return tex
    .replace(/\\cdot(?=[a-zA-Z0-9\\])/g, '\\cdot ')
    .replace(/\\times(?=[a-zA-Z0-9\\])/g, '\\times ');
}

// ---------- LaTeX Recursive-Descent AST ----------

export type MathNode =
  | { type: 'group'; children: MathNode[] }
  | { type: 'text'; value: string; normal?: boolean }
  | { type: 'vec'; base: MathNode }
  | { type: 'frac'; num: MathNode; den: MathNode }
  | { type: 'sqrt'; body: MathNode; degree?: MathNode }
  | { type: 'sub'; base: MathNode; sub: MathNode }
  | { type: 'sup'; base: MathNode; sup: MathNode }
  | { type: 'subsup'; base: MathNode; sub: MathNode; sup: MathNode }
  | { type: 'brackets'; open: string; close: string; body: MathNode[] };

const SYMBOL_MAP: Record<string, string> = {
  Delta: 'Δ',
  Sigma: 'Σ',
  Omega: 'Ω',
  Phi: 'Φ',
  Psi: 'Ψ',
  Gamma: 'Γ',
  Lambda: 'Λ',
  Theta: 'Θ',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  varphi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',
  cdot: '·',
  times: '×',
  div: '÷',
  pm: '±',
  mp: '∓',
  approx: '≈',
  neq: '≠',
  ne: '≠',
  leq: '≤',
  le: '≤',
  geq: '≥',
  ge: '≥',
  gg: '≫',
  ll: '≪',
  equiv: '≡',
  sim: '∼',
  propto: '∝',
  infty: '∞',
  circ: '°',
  degree: '°',
  prime: '′',
  Rightarrow: '⇒',
  Leftrightarrow: '⇔',
  rightarrow: '→',
  to: '→',
  leftarrow: '←',
  dots: '…',
  ldots: '…',
  cdots: '⋯',
  quad: '  ',
  qquad: '    ',
  ',': ' ',
  ';': ' ',
  ':': ' ',
  '!': '',
  ' ': ' ',
  '{': '{',
  '}': '}',
  '%': '%',
};

class LatexParser {
  private i = 0;
  constructor(private readonly src: string) {}

  parse(): MathNode[] {
    return this.parseUntil(null);
  }

  private skipSpaces() {
    while (this.i < this.src.length && /\s/.test(this.src[this.i])) {
      this.i++;
    }
  }

  private parseUntil(stopToken: string | null): MathNode[] {
    const nodes: MathNode[] = [];
    while (this.i < this.src.length) {
      if (stopToken && this.src.startsWith(stopToken, this.i)) {
        this.i += stopToken.length;
        break;
      }
      const ch = this.src[this.i];
      if (/\s/.test(ch)) {
        this.i++;
        continue;
      }
      if (ch === '}' && stopToken === '}') {
        this.i++;
        break;
      }
      if (ch === '}' && !stopToken) {
        this.i++;
        continue;
      }
      const atom = this.parseAtomWithScripts();
      if (atom) nodes.push(atom);
    }
    return nodes;
  }

  private parseAtomWithScripts(): MathNode | null {
    let base = this.parseAtom();
    if (!base) return null;

    let sub: MathNode | undefined;
    let sup: MathNode | undefined;

    // Handle prime ' and subscripts/superscripts in any order
    while (this.i < this.src.length) {
      this.skipSpaces();
      const ch = this.src[this.i];
      if (ch === "'") {
        this.i++;
        let primes = '′';
        while (this.src[this.i] === "'") {
          this.i++;
          primes += '′';
        }
        // Attach prime directly or as part of base / sup depending on existing sub
        if (base.type === 'text') {
          base = { type: 'text', value: `${base.value}${primes}`, normal: base.normal };
        } else if (base.type === 'vec') {
          base = {
            type: 'group',
            children: [base, { type: 'text', value: primes }],
          };
        } else {
          base = { type: 'group', children: [base, { type: 'text', value: primes }] };
        }
        continue;
      }
      if (ch === '_' && !sub) {
        this.i++;
        sub = this.parseArg();
        continue;
      }
      if (ch === '^' && !sup) {
        this.i++;
        sup = this.parseArg();
        continue;
      }
      break;
    }

    if (sub && sup) {
      return { type: 'subsup', base, sub, sup };
    }
    if (sub) {
      return { type: 'sub', base, sub };
    }
    if (sup) {
      return { type: 'sup', base, sup };
    }
    return base;
  }

  private parseArg(): MathNode {
    this.skipSpaces();
    if (this.i >= this.src.length) return { type: 'text', value: '' };
    if (this.src[this.i] === '{') {
      this.i++;
      const children = this.parseUntil('}');
      if (children.length === 1) return children[0];
      return { type: 'group', children };
    }
    return this.parseAtom() || { type: 'text', value: '' };
  }

  private parseAtom(): MathNode | null {
    this.skipSpaces();
    if (this.i >= this.src.length) return null;

    const ch = this.src[this.i];

    if (ch === '{') {
      this.i++;
      const children = this.parseUntil('}');
      return { type: 'group', children };
    }

    if (ch === '\\') {
      this.i++;
      if (this.i >= this.src.length) return null;
      const next = this.src[this.i];

      // Single-char escaped commands like \, \; \: \! \{ \} \%
      if (!/[a-zA-Z]/.test(next)) {
        this.i++;
        const mapped = SYMBOL_MAP[next] ?? next;
        return { type: 'text', value: mapped, normal: true };
      }

      let cmd = '';
      while (this.i < this.src.length && /[a-zA-Z]/.test(this.src[this.i])) {
        cmd += this.src[this.i++];
      }

      if (cmd === 'vec' || cmd === 'overrightarrow') {
        const base = this.parseArg();
        return { type: 'vec', base };
      }

      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
        const num = this.parseArg();
        const den = this.parseArg();
        return { type: 'frac', num, den };
      }

      if (cmd === 'sqrt') {
        this.skipSpaces();
        let degree: MathNode | undefined;
        if (this.src[this.i] === '[') {
          this.i++;
          const degNodes = this.parseUntil(']');
          degree = degNodes.length === 1 ? degNodes[0] : { type: 'group', children: degNodes };
        }
        const body = this.parseArg();
        return { type: 'sqrt', body, degree };
      }

      if (cmd === 'text' || cmd === 'mathrm' || cmd === 'textbf' || cmd === 'mathbf' || cmd === 'operatorname') {
        this.skipSpaces();
        if (this.src[this.i] === '{') {
          this.i++;
          let rawText = '';
          let depth = 1;
          while (this.i < this.src.length && depth > 0) {
            const c = this.src[this.i++];
            if (c === '{') {
              depth++;
              rawText += c;
            } else if (c === '}') {
              depth--;
              if (depth > 0) rawText += c;
            } else {
              rawText += c;
            }
          }
          // Replace inner \cdot inside \text{}
          const cleaned = rawText.replace(/\\cdot/g, '·').replace(/\\times/g, '×');
          return { type: 'text', value: cleaned, normal: true };
        }
        return { type: 'text', value: '', normal: true };
      }

      if (cmd === 'left') {
        this.skipSpaces();
        let open = this.src[this.i] || '(';
        if (open === '\\') {
          this.i++;
          open = this.src[this.i] || '{';
        }
        this.i++;
        if (open === '.') open = '';
        const body = this.parseUntilLeftRightEnd();
        return { type: 'brackets', open, close: body.close, body: body.nodes };
      }

      if (cmd === 'right') {
        // Consumed when parseUntilLeftRightEnd isn't active
        this.skipSpaces();
        if (this.i < this.src.length) this.i++;
        return null;
      }

      if (SYMBOL_MAP[cmd] !== undefined) {
        return { type: 'text', value: SYMBOL_MAP[cmd], normal: true };
      }

      // Common physics function names: sin, cos, tan, log, ln, lim
      return { type: 'text', value: cmd, normal: true };
    }

    // Plain single character: operators/digits/variables
    this.i++;
    if ('+-=<>/*(),.;:!?|[]'.includes(ch)) {
      const spaced =
        ch === '=' || ch === '+' || ch === '-'
          ? ` ${ch === '-' ? '−' : ch} `
          : ch;
      return { type: 'text', value: spaced, normal: true };
    }
    return { type: 'text', value: ch, normal: /[0-9]/.test(ch) };
  }

  private parseUntilLeftRightEnd(): { nodes: MathNode[]; close: string } {
    const nodes: MathNode[] = [];
    let close = ')';
    while (this.i < this.src.length) {
      this.skipSpaces();
      if (this.src.startsWith('\\right', this.i)) {
        this.i += 6;
        this.skipSpaces();
        let cl = this.src[this.i] || ')';
        if (cl === '\\') {
          this.i++;
          cl = this.src[this.i] || '}';
        }
        if (this.i < this.src.length) this.i++;
        close = cl === '.' ? '' : cl;
        break;
      }
      const atom = this.parseAtomWithScripts();
      if (atom) nodes.push(atom);
    }
    return { nodes, close };
  }
}

export function parseLatexToAst(tex: string): MathNode[] {
  const parser = new LatexParser(tex.trim());
  return parser.parse();
}

// ---------- Plain-Text / Readable Unicode Converter ----------

function astNodeToPlain(node: MathNode, needsWrap = false): string {
  switch (node.type) {
    case 'group': {
      const inner = node.children.map((c) => astNodeToPlain(c)).join('');
      return needsWrap && node.children.length > 1 ? `(${inner})` : inner;
    }
    case 'text':
      return node.value;
    case 'vec': {
      const b = astNodeToPlain(node.base);
      return `${b}\u20D7`;
    }
    case 'frac': {
      const n = astNodeToPlain(node.num, true);
      const d = astNodeToPlain(node.den, true);
      return `${n}/${d}`;
    }
    case 'sqrt': {
      const inner = astNodeToPlain(node.body);
      const deg = node.degree ? `${astNodeToPlain(node.degree)}√` : '√';
      return `${deg}(${inner})`;
    }
    case 'sub':
      return `${astNodeToPlain(node.base)}_${astNodeToPlain(node.sub)}`;
    case 'sup':
      return `${astNodeToPlain(node.base)}^${astNodeToPlain(node.sup)}`;
    case 'subsup':
      return `${astNodeToPlain(node.base)}_${astNodeToPlain(node.sub)}^${astNodeToPlain(node.sup)}`;
    case 'brackets':
      return `${node.open}${node.body.map((c) => astNodeToPlain(c)).join('')}${node.close}`;
  }
}

export function formatMathTextToPlain(raw: string): string {
  if (!raw) return '';
  return splitMathSegments(raw)
    .map((seg) => {
      if (seg.kind === 'text') return seg.value;
      const ast = parseLatexToAst(seg.tex);
      return ast.map((n) => astNodeToPlain(n)).join('').replace(/\s{2,}/g, ' ').trim();
    })
    .join('');
}

// ---------- PptxGenJS Rich-Text Run Converter ----------

export interface PptxRichRun {
  text: string;
  italic?: boolean;
  bold?: boolean;
  subscript?: boolean;
  superscript?: boolean;
}

function collectAstPptxRuns(
  node: MathNode,
  runs: PptxRichRun[],
  scriptState?: { subscript?: boolean; superscript?: boolean }
) {
  switch (node.type) {
    case 'group':
      node.children.forEach((c) => collectAstPptxRuns(c, runs, scriptState));
      break;
    case 'text': {
      if (!node.value) break;
      runs.push({
        text: node.value,
        italic: !node.normal && /[a-zA-Z]/.test(node.value),
        ...scriptState,
      });
      break;
    }
    case 'vec': {
      // Collect base, attach combining right arrow on first char
      const baseRuns: PptxRichRun[] = [];
      collectAstPptxRuns(node.base, baseRuns, scriptState);
      if (baseRuns.length > 0) {
        baseRuns[0] = {
          ...baseRuns[0],
          text: `${baseRuns[0].text}\u20D7`,
        };
      }
      runs.push(...baseRuns);
      break;
    }
    case 'frac': {
      const needsNumParens = node.num.type === 'group' && node.num.children.length > 1;
      const needsDenParens = node.den.type === 'group' && node.den.children.length > 1;
      if (needsNumParens) runs.push({ text: '(', ...scriptState });
      collectAstPptxRuns(node.num, runs, scriptState);
      if (needsNumParens) runs.push({ text: ')', ...scriptState });
      runs.push({ text: '/', ...scriptState });
      if (needsDenParens) runs.push({ text: '(', ...scriptState });
      collectAstPptxRuns(node.den, runs, scriptState);
      if (needsDenParens) runs.push({ text: ')', ...scriptState });
      break;
    }
    case 'sqrt': {
      if (node.degree) {
        collectAstPptxRuns(node.degree, runs, { superscript: true });
      }
      runs.push({ text: '√(', ...scriptState });
      collectAstPptxRuns(node.body, runs, scriptState);
      runs.push({ text: ')', ...scriptState });
      break;
    }
    case 'sub': {
      collectAstPptxRuns(node.base, runs, scriptState);
      collectAstPptxRuns(node.sub, runs, { subscript: true });
      break;
    }
    case 'sup': {
      collectAstPptxRuns(node.base, runs, scriptState);
      collectAstPptxRuns(node.sup, runs, { superscript: true });
      break;
    }
    case 'subsup': {
      collectAstPptxRuns(node.base, runs, scriptState);
      collectAstPptxRuns(node.sub, runs, { subscript: true });
      collectAstPptxRuns(node.sup, runs, { superscript: true });
      break;
    }
    case 'brackets': {
      if (node.open) runs.push({ text: node.open, ...scriptState });
      node.body.forEach((c) => collectAstPptxRuns(c, runs, scriptState));
      if (node.close) runs.push({ text: node.close, ...scriptState });
      break;
    }
  }
}

export function splitTextToPptxRuns(raw: string): PptxRichRun[] {
  if (!raw) return [{ text: '' }];
  const runs: PptxRichRun[] = [];
  for (const seg of splitMathSegments(raw)) {
    if (seg.kind === 'text') {
      if (seg.value) runs.push({ text: seg.value });
    } else {
      const ast = parseLatexToAst(seg.tex);
      ast.forEach((node) => collectAstPptxRuns(node, runs));
    }
  }
  return runs.length > 0 ? runs : [{ text: '' }];
}
