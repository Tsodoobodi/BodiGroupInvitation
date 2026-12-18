import type { CSSProperties } from 'react';

const PATH = 'M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z';

/** Bodi логоны дөрвөн салаат од */
export default function Sparkle({
  size = 12,
  color = '#EAF2FF',
  className,
  style,
}: {
  size?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
      <path d={PATH} fill={color} />
    </svg>
  );
}
