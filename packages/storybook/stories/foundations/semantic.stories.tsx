import { AA, type ContrastPair, badgePairs, semanticPairs, themes } from '@api7/ui-components/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';

function PairTable({ pairs }: { pairs: ContrastPair[] }) {
  return (
    <table className="text-sm">
      <thead>
        <tr className="text-left text-muted-foreground">
          <th className="py-1 pr-6 font-medium">Pair</th>
          <th className="py-1 pr-6 font-medium">Sample</th>
          <th className="py-1 font-medium">Ratio</th>
        </tr>
      </thead>
      <tbody>
        {pairs.map((pair) => (
          <tr key={pair.name}>
            <td className="py-1 pr-6">{pair.name}</td>
            <td className="py-1 pr-6">
              <span
                className="inline-block rounded-sm px-2 py-0.5"
                style={{ color: pair.foreground, backgroundColor: pair.background }}
              >
                Aa 0123
              </span>
            </td>
            <td className="py-1">
              {pair.ratio.toFixed(2)} {pair.ratio >= AA ? 'AA' : 'FAIL'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const meta = {
  title: 'Semantic colors',
  component: PairTable,
} satisfies Meta<typeof PairTable>;

export default meta;

export const Semantic: StoryObj<typeof meta> = {
  args: { pairs: semanticPairs(themes.light) },
};

export const SemanticDark: StoryObj<typeof meta> = {
  args: { pairs: semanticPairs(themes.dark) },
};

export const Badges: StoryObj<typeof meta> = {
  args: { pairs: badgePairs('light') },
};

export const BadgesDark: StoryObj<typeof meta> = {
  args: { pairs: badgePairs('dark') },
};
