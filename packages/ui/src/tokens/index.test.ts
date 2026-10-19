import * as tokens from './index';
import { describe, expect, it } from 'vitest';

describe('public tokens entry', () => {
  it('exports only the token data the documentation pages use', () => {
    expect(Object.keys(tokens).sort()).toEqual(
      ['AA', 'FAMILIES', 'STEPS', 'badgePairs', 'palette', 'semanticPairs', 'themes'].sort()
    );
  });

  it('keeps the CSS generators internal', () => {
    expect(tokens).not.toHaveProperty('renderThemeCss');
    expect(tokens).not.toHaveProperty('renderStoryThemeCss');
  });
});
