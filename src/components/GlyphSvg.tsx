import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';

/** Estrela de quatro pontas com lados curvos, usada em vários ícones. */
function sparkle(x: number, y: number, r: number) {
  const k = r * 0.15;
  return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
}

type Draw = (color: string) => React.ReactNode;

/** Desenhos em uma grade de 32×32, traço fino e arredondado. */
export const glyphs = {
  // Uma estrela no centro e um astro numa órbita redonda e aberta (uma elipse lembrava um olho).
  orbit: (color) => (
    <>
      <Path d={sparkle(16, 16, 4.5)} />
      <Path d="M25.53 10.5A11 11 0 1 1 21.5 6.47" />
      <Circle cx={23.78} cy={8.22} r={2} fill={color} stroke="none" />
    </>
  ),
  constellation: (color) => (
    <>
      <Path d="M6 23 L11.5 13.5 L19.5 18 L24 10" opacity={0.5} />
      <Circle cx={6} cy={23} r={1.4} fill={color} stroke="none" />
      <Circle cx={11.5} cy={13.5} r={1.4} fill={color} stroke="none" />
      <Circle cx={19.5} cy={18} r={1.4} fill={color} stroke="none" />
      <Path d={sparkle(25, 8.5, 4.2)} />
    </>
  ),
  moonBreath: () => (
    <>
      <Path d="M19 6.1A8 8 0 1 0 22.5 15.7A6 6 0 0 1 19 6.1Z" />
      <Path d="M5 25.5c1.7-1.2 3.3-1.2 5 0s3.3 1.2 5 0 3.3-1.2 5 0 3.3 1.2 5 0" />
      <Path d="M10 28.8c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0" opacity={0.55} />
    </>
  ),
  notebookStar: () => (
    <>
      <Path d="M8 5.5h14a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1-2.5 2.5H8z" />
      <Path d="M11.5 5.5v21" opacity={0.5} />
      <Path d={sparkle(18.2, 16, 4.2)} />
    </>
  ),
  personHalo: () => (
    <>
      <Circle cx={16} cy={13} r={3.8} />
      <Path d="M8.5 27c1.2-4.6 4.2-7 7.5-7s6.3 2.4 7.5 7" />
      <Path d="M10.5 6.2c3.2-2.4 7.8-2.4 11 0" opacity={0.6} />
    </>
  ),
  quill: () => (
    <>
      <Path d="M25.5 5.5C16.5 6 10.5 12.5 10 21.5c8.5-.6 14.8-6.8 15.5-16z" />
      <Path d="M6.5 26.5L19 13" />
      <Path d="M14 17.5h4.5M16.5 13.5h4" opacity={0.5} />
    </>
  ),
  heartStar: () => (
    <>
      <Path d="M14.5 10.8A5 5 0 0 0 5.5 13.5C5.5 18.5 10 22.5 16 26.5c6-4 10.5-8 10.5-13a5 5 0 0 0-9-2.7" />
      <Path d={sparkle(16, 8, 2.8)} />
    </>
  ),
  eyeStar: () => (
    <>
      <Path d="M4.5 16c3-5 7-7.5 11.5-7.5S24.5 11 27.5 16c-3 5-7 7.5-11.5 7.5S7.5 21 4.5 16z" />
      <Path d={sparkle(16, 16, 4)} />
    </>
  ),
  photos: () => (
    <>
      <Path d="M5.5 9.8l11-1.6 1.7 11.5-11 1.6z" />
      <Path d="M15.5 12.6l10.5 1.4-1.4 10.7-10.5-1.4z" />
      <Path d={sparkle(20, 18.8, 2.6)} />
    </>
  ),
  mirror: () => (
    <>
      <Ellipse cx={16} cy={13} rx={7} ry={8.5} />
      <Path d="M16 21.5v5.5M12.5 27h7" />
      <Path d="M12.6 10.2c.6-1.8 1.8-3 3.4-3.4" opacity={0.6} />
    </>
  ),
  moonHorizon: () => (
    <>
      <Path d="M18.05 8.36A6 6 0 1 0 21.2 17A5 5 0 0 1 18.05 8.36Z" />
      <Path d="M4.5 22.5h23" />
      <Path d="M9 26h14" opacity={0.5} />
      <Path d="M12.5 29h7" opacity={0.3} />
    </>
  ),
  swap: () => (
    <>
      <Path d="M7 12.5c1.6-4 5-6.5 9-6.5 3.2 0 6 1.5 7.8 4" />
      <Path d="M24.5 5.5v4.8h-4.8" />
      <Path d="M25 19.5c-1.6 4-5 6.5-9 6.5-3.2 0-6-1.5-7.8-4" />
      <Path d="M7.5 26.5v-4.8h4.8" />
      <Path d={sparkle(16, 16, 3)} />
    </>
  ),
  laurel: () => (
    <>
      <Path d="M10 26C6 22 5.5 15.5 8.5 9" />
      <Path d="M22 26C26 22 26.5 15.5 23.5 9" />
      <Path d="M8.6 22c-2.2-.2-3.6-1.5-4-3.5 2.2 0 3.6 1.3 4 3.5z" />
      <Path d="M7.2 17c-2.2-.2-3.6-1.5-4-3.5 2.2 0 3.6 1.3 4 3.5z" />
      <Path d="M7.6 12c-2-.4-3.2-1.8-3.4-3.8 2.1.2 3.3 1.6 3.4 3.8z" />
      <Path d="M23.4 22c2.2-.2 3.6-1.5 4-3.5-2.2 0-3.6 1.3-4 3.5z" />
      <Path d="M24.8 17c2.2-.2 3.6-1.5 4-3.5-2.2 0-3.6 1.3-4 3.5z" />
      <Path d="M24.4 12c2-.4 3.2-1.8 3.4-3.8-2.1.2-3.3 1.6-3.4 3.8z" />
      <Path d={sparkle(16, 15, 3.6)} />
    </>
  ),
  shootingStar: () => (
    <>
      <Path d={sparkle(21, 11, 4.5)} />
      <Path d="M17 15L6 26" />
      <Path d="M14 13.5L7.5 20" opacity={0.5} />
      <Path d="M18.5 18L12 24.5" opacity={0.5} />
    </>
  ),
  moonPhases: (color) => (
    <>
      <Circle cx={7} cy={17} r={2.6} />
      <Path d="M17.2 13.6A3.4 3.4 0 1 0 17.2 20.4A2.6 2.6 0 0 1 17.2 13.6Z" />
      <Circle cx={25} cy={17} r={3} fill={color} stroke="none" />
      <Path d="M6 10c6-4 14-4 20 0" opacity={0.45} />
    </>
  ),
  quoteStar: () => (
    <>
      <Circle cx={10} cy={17} r={2.6} />
      <Path d="M7.4 17c0-3.8 1.4-6.2 4.2-7.4" />
      <Circle cx={19} cy={17} r={2.6} />
      <Path d="M16.4 17c0-3.8 1.4-6.2 4.2-7.4" />
      <Path d={sparkle(25, 24.5, 3)} />
    </>
  ),
  bell: () => (
    <>
      <Path d="M10 21.5V15a6 6 0 0 1 12 0v6.5l2 2.5H8z" />
      <Path d="M14 27.5a2.2 2.2 0 0 0 4 0" />
      <Path d="M16 9V6.8" />
      <Path d={sparkle(25.5, 7, 2.6)} />
    </>
  ),
  envelope: () => (
    <>
      <Path d="M5 10h20v15H5z" />
      <Path d="M5 10.5l10 8 10-8" />
      <Path d={sparkle(26.5, 5.5, 2.6)} />
    </>
  ),
  mountainStar: () => (
    <>
      <Path d="M4 26L12.5 14L17 20L20.5 15.5L28 26Z" />
      <Path d={sparkle(21, 7.5, 3.2)} />
    </>
  ),
  gem: () => (
    <>
      <Path d="M10 7h12l5 6-11 13L5 13z" />
      <Path d="M5 13h22" />
      <Path d="M13 7l-2.5 6L16 26l5.5-13L19 7" opacity={0.5} />
    </>
  ),
  sprout: () => (
    <>
      <Path d="M16 27V15" />
      <Path d="M16 19c-4.5 0-7.5-2.8-8-7.5 4.6 0 7.6 2.8 8 7.5z" />
      <Path d="M16 15c.3-4.8 3.4-7.8 8.5-8-.3 4.8-3.4 7.7-8.5 8z" />
      <Path d="M10 27h12" opacity={0.5} />
    </>
  ),
  waves: () => (
    <>
      <Path d="M4 11c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0 4 1.6 6 0" />
      <Path d="M4 17c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0 4 1.6 6 0" />
      <Path d="M4 23c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0 4 1.6 6 0" opacity={0.55} />
    </>
  ),
  flower: () => (
    <>
      {[0, 72, 144, 216, 288].map((angle) => (
        <Ellipse
          key={angle}
          cx={16}
          cy={7.6}
          rx={2.6}
          ry={3.6}
          transform={`rotate(${angle} 16 13)`}
        />
      ))}
      <Circle cx={16} cy={13} r={2.2} />
      <Path d="M16 19.2V28" />
      <Path d="M16 24c2.5-.2 4.2-1.6 4.6-3.8-2.5.2-4.2 1.6-4.6 3.8z" />
    </>
  ),
  brushStar: () => (
    <>
      <Path d="M24.5 5.5L14 16" />
      <Path d="M14 16c-2.6-.6-5 .8-5.4 3.6-.3 2-1.3 3.4-3.1 4.2 3.8 1 7.5.2 9.3-2.5 1-1.6.5-4.3-.8-5.3z" />
      <Path d={sparkle(24, 22, 3)} />
    </>
  ),
  linkedRings: () => (
    <>
      <Circle cx={12} cy={17} r={6} />
      <Circle cx={20} cy={17} r={6} />
      <Path d={sparkle(16, 6, 2.4)} />
    </>
  ),
  sunrise: () => (
    <>
      <Path d="M4 22h24" />
      <Path d="M10 22a6 6 0 0 1 12 0" />
      <Path d="M16 9.5v2.5M7.5 13.5l1.8 1.8M24.5 13.5l-1.8 1.8" />
      <Path d="M9 26h14" opacity={0.5} />
    </>
  ),
  sun: () => (
    <>
      <Circle cx={16} cy={16} r={5} />
      <Path d="M16 4.5v3M16 24.5v3M4.5 16h3M24.5 16h3M7.9 7.9l2.1 2.1M22 22l2.1 2.1M7.9 24.1l2.1-2.1M22 10l2.1-2.1" />
    </>
  ),
  sunCloud: () => (
    <>
      <Circle cx={11} cy={11} r={4} />
      <Path d="M11 3.5v2M3.5 11h2M5.7 5.7l1.4 1.4M16.3 5.7l-1.4 1.4" />
      <Path d="M11 26h12a4.2 4.2 0 0 0 0-8.4 6 6 0 0 0-11.3 1.3A3.6 3.6 0 0 0 11 26z" />
    </>
  ),
} satisfies Record<string, Draw>;

export type SvgGlyphName = keyof typeof glyphs;

/** Só é carregado quando o módulo nativo do react-native-svg existe (ver Glyph.tsx). */
export function GlyphSvg({
  name,
  size,
  color,
}: {
  name: SvgGlyphName;
  size: number;
  color: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G fill="none" stroke={color} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round">
        {glyphs[name](color)}
      </G>
    </Svg>
  );
}

/** A marca do Well Bell (Lua-sino): Lua crescente virada para baixo, como um sino, e uma estrela de badalo. */
export function LogoSvg({
  size,
  colors,
}: {
  size: number;
  colors: readonly [string, string, string];
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="wellbell-logo" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors[0]} />
          <Stop offset="0.55" stopColor={colors[1]} />
          <Stop offset="1" stopColor={colors[2]} />
        </LinearGradient>
      </Defs>
      <Path
        d="M24.75 64.2 A30 30 0 1 1 75.25 64.2 A26 26 0 1 0 24.75 64.2 Z"
        fill="url(#wellbell-logo)"
      />
      <Path
        d="M50 33 V65"
        stroke="url(#wellbell-logo)"
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={0.7}
      />
      <Path d={sparkle(50, 73, 8)} fill="url(#wellbell-logo)" />
    </Svg>
  );
}
