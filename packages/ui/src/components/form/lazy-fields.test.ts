import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const srcDir = fileURLToPath(new URL('../../', import.meta.url));

function resolveModule(specifier: string, from: string): string | null {
  const base = specifier.startsWith('@/')
    ? resolvePath(srcDir, specifier.slice(2))
    : specifier.startsWith('.')
      ? resolvePath(dirname(from), specifier)
      : null;
  if (!base) return null;
  for (const candidate of [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

/** Collects the specifiers a module loads eagerly. Type-only imports are erased, dynamic imports are not eager. */
function staticImports(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const specifiers: string[] = [];
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      if (clause?.isTypeOnly) continue;
      const named = clause?.namedBindings;
      const onlyTypeNames =
        named && ts.isNamedImports(named) && !clause?.name && named.elements.every((element) => element.isTypeOnly);
      if (onlyTypeNames) continue;
      specifiers.push((statement.moduleSpecifier as ts.StringLiteral).text);
    } else if (ts.isExportDeclaration(statement) && statement.moduleSpecifier && !statement.isTypeOnly) {
      specifiers.push((statement.moduleSpecifier as ts.StringLiteral).text);
    }
  }
  return specifiers;
}

function eagerGraph(entry: string): { files: Set<string>; packages: Set<string> } {
  const files = new Set<string>();
  const packages = new Set<string>();
  const queue = [entry];
  while (queue.length > 0) {
    const file = queue.pop() as string;
    if (files.has(file)) continue;
    files.add(file);
    for (const specifier of staticImports(file)) {
      const resolved = resolveModule(specifier, file);
      if (resolved) queue.push(resolved);
      else if (!specifier.startsWith('.') && !specifier.startsWith('@/')) packages.add(specifier);
    }
  }
  return { files, packages };
}

describe('useAppForm eager module graph', () => {
  const { files, packages } = eagerGraph(resolvePath(srcDir, 'components/form/form.ts'));
  const loaded = (parts: string[]) => [...files].filter((file) => parts.some((part) => file.includes(part)));

  it('does not load the date picker or react-day-picker until a date field renders', () => {
    expect(loaded(['/date-picker/', '/calendar/'])).toEqual([]);
    expect([...packages].filter((name) => name.startsWith('react-day-picker'))).toEqual([]);
  });

  it('does not load select, combobox or number field until such a field renders', () => {
    expect(loaded(['/select/', '/combobox/', '/number-field/', '/choice-fields.'])).toEqual([]);
  });
});
