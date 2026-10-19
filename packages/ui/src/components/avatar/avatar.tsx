import { useState, type ComponentProps } from 'react';
import { cn } from '@/lib/cn';

const SIZES = {
  sm: { px: 24, className: 'asu:size-6 asu:text-[10px]' },
  md: { px: 28, className: 'asu:size-7 asu:text-xs' },
  lg: { px: 40, className: 'asu:size-10 asu:text-base' },
  xl: { px: 96, className: 'asu:size-24 asu:text-4xl' },
} as const;

export type AvatarSize = keyof typeof SIZES;

export type AvatarProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** Address of the picture. When it is missing or cannot be loaded, the initial of `name` is shown. */
  src?: string | null;
  /** Whose picture it is: the source of the initial and of the colour behind it. */
  name: string;
  size?: AvatarSize;
  /** Description of the picture. Empty by default, since the name is usually written next to it. */
  alt?: string;
};

// First character as a person counts it, so an emoji or a Han character is one.
function initialOf(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toLocaleUpperCase() : '?';
}

// A stable colour per name. The lightness is low enough for white text to stay
// readable on every hue.
function colourOf(name: string): string {
  let hash = 0;
  for (const character of Array.from(name.trim().toLowerCase())) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
  }
  return `hsl(${hash % 360} 45% 36%)`;
}

function Avatar({ src, name, size = 'md', alt = '', className, style, ...props }: AvatarProps) {
  // The address that failed, not a flag, so a new address is tried again.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && src !== failedSrc;
  const { px, className: sizeClassName } = SIZES[size];
  return (
    <span
      data-slot="avatar"
      data-size={size}
      className={cn(
        'asu:relative asu:inline-flex asu:shrink-0 asu:items-center asu:justify-center asu:overflow-hidden asu:rounded-full asu:font-medium asu:text-white asu:select-none',
        sizeClassName,
        className,
      )}
      style={showImage ? style : { backgroundColor: colourOf(name), ...style }}
      {...props}
    >
      {showImage ? (
        <img
          data-slot="avatar-image"
          src={src ?? undefined}
          alt={alt}
          width={px}
          height={px}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src ?? null)}
          className="asu:size-full asu:object-cover"
        />
      ) : (
        <span data-slot="avatar-initial" aria-hidden="true">
          {initialOf(name)}
        </span>
      )}
    </span>
  );
}

export { Avatar };
