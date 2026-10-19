import { FAMILIES, STEPS, palette } from '@api7/ui-components/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';

function PaletteGrid() {
  return (
    <div className="flex flex-col gap-6">
      {FAMILIES.map((family) => (
        <section key={family}>
          <h2 className="mb-2 text-sm font-medium text-foreground">{family}</h2>
          <div className="grid grid-cols-11 gap-2">
            {STEPS.map((step) => (
              <figure key={step} className="m-0">
                <div
                  className="h-10 rounded-md border border-border"
                  style={{ backgroundColor: palette[family][step] }}
                />
                <figcaption className="mt-1 text-xs text-muted-foreground">
                  {step}
                  <br />
                  {palette[family][step]}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

const meta = {
  title: 'Palette',
  component: PaletteGrid,
} satisfies Meta<typeof PaletteGrid>;

export default meta;

export const All: StoryObj<typeof meta> = {};
