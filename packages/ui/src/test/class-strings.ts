import ts from 'typescript';

// Returns the span of the inner, delimiter-free text of a string-like leaf node, or null for any
// other node kind.
function literalSpan(node: ts.Node): { start: number; end: number } | null {
  switch (node.kind) {
    case ts.SyntaxKind.StringLiteral:
    case ts.SyntaxKind.NoSubstitutionTemplateLiteral:
      return { start: node.getStart() + 1, end: node.getEnd() - 1 };
    case ts.SyntaxKind.TemplateHead:
    case ts.SyntaxKind.TemplateMiddle:
      return { start: node.getStart() + 1, end: node.getEnd() - 2 };
    case ts.SyntaxKind.TemplateTail:
      return { start: node.getStart() + 1, end: node.getEnd() - 1 };
    default:
      return null;
  }
}

// Lists the text of every string literal and template literal part of a source file, with the line
// it starts on. Tests use it to look at class strings without matching comments or other code.
export function classStrings(path: string, source: string): { line: number; text: string }[] {
  const kind = path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, kind);
  const out: { line: number; text: string }[] = [];
  function visit(node: ts.Node) {
    const span = literalSpan(node);
    if (span) {
      const { line } = file.getLineAndCharacterOfPosition(node.getStart());
      out.push({ line: line + 1, text: source.slice(span.start, span.end) });
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return out;
}

// Splits `hover:[&_tr]:border-b` into its variant chain and its utility, ignoring colons inside
// brackets and parentheses.
export function splitVariants(token: string): { variants: string; utility: string } {
  let depth = 0;
  let last = -1;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === '[' || c === '(') depth++;
    else if (c === ']' || c === ')') depth--;
    else if (c === ':' && depth === 0) last = i;
  }
  return { variants: token.slice(0, last + 1), utility: token.slice(last + 1) };
}
