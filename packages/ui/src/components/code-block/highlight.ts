import bash from 'refractor/bash';
import { refractor } from 'refractor/core';
import css from 'refractor/css';
import javascript from 'refractor/javascript';
import json from 'refractor/json';
import lua from 'refractor/lua';
import markup from 'refractor/markup';
import typescript from 'refractor/typescript';
import yaml from 'refractor/yaml';

for (const syntax of [bash, css, javascript, json, lua, markup, typescript, yaml]) refractor.register(syntax);

interface Token {
  content: string;
  types: string[];
}

export function highlightLines(code: string, language: string): Token[][] {
  const grammar = language.toLowerCase();
  const nodes = refractor.registered(grammar)
    ? refractor.highlight(code, grammar).children
    : [{ type: 'text' as const, value: code }];
  const lines: Token[][] = [[]];

  function visit(nodes: ReturnType<typeof refractor.highlight>['children'], types: string[] = []) {
    for (const node of nodes) {
      if (node.type === 'element') {
        visit(node.children, [...types, ...((node.properties.className ?? []) as string[])]);
      } else if (node.type === 'text') {
        const parts = node.value.split(/(\r\n|\r|\n)/);
        parts.forEach((content, index) => {
          if (content) lines[lines.length - 1].push({ content, types });
          if (index % 2 === 1) lines.push([]);
        });
      }
    }
  }

  visit(nodes);
  return lines;
}

export function tokenClassName(types: string[]) {
  if (types.some((type) => ['comment', 'prolog', 'doctype'].includes(type))) return 'text-muted-foreground';
  if (types.some((type) => ['string', 'char', 'attr-value'].includes(type))) return 'text-success-foreground';
  if (
    types.some((type) =>
      [
        'keyword',
        'boolean',
        'number',
        'constant',
        'property',
        'key',
        'atrule',
        'variable',
        'tag',
        'attr-name',
      ].includes(type)
    )
  )
    return 'text-primary-text';
  if (types.some((type) => ['function', 'class-name', 'builtin'].includes(type))) return 'text-warning-foreground';
  return undefined;
}
