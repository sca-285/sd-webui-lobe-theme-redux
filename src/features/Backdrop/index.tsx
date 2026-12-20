/**
 * Background art: a quiet layer behind the whole interface (Theme Settings >
 * Effects > Background art), not the start-up splash.
 *
 * One fixed layer under everything, pointer-events off, drawn with CSS
 * gradients and inline SVG in two or three colours: the theme's own (primary and
 * second accent), the calm spectrum, or plain grey. Inline SVG reads the
 * colours from CSS variables, so nothing is rasterised and a colour change needs
 * no redraw. The slow drift stops with "UI animations: Off", Reduce animation
 * and the system's reduced-motion setting.
 */
import { useTheme } from 'antd-style';
import { adjustHue, parseToHsl } from 'polished';
import { type CSSProperties, memo, useMemo } from 'react';

import type { WebuiSetting } from '@/store';

import { useStyles } from './style';

export type BackdropArt = WebuiSetting['backdropArt'];
export type BackdropPalette = WebuiSetting['backdropPalette'];

export const BACKDROP_ARTS: BackdropArt[] = [
  'glow',
  'mesh',
  'dots',
  'grid',
  'waves',
  'bulbs',
  'abstract',
  'topo',
  'none',
];

/** A fixed pseudo-random sequence, so the art is the same on every load. */
const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 16_807) % 2_147_483_647;
    return (state - 1) / 2_147_483_646;
  };
};

const VIOLET = '#7c6cff';
const CYAN = '#22d3ee';
const SPECTRUM = ['#f07a8a', '#f5a65b', '#e3cf5b', '#7fd18b', '#5ec8e5', '#8b9cf7', '#c08af0'];

const greyish = (c: string) => {
  try {
    return parseToHsl(c).saturation < 0.18;
  } catch {
    return true;
  }
};

/** Three colours for the art. A grey primary gets violet and cyan, so the art has colour. */
export const backdropColors = (
  palette: BackdropPalette,
  primary: string,
  secondary: string | undefined,
  dark: boolean,
): string[] => {
  if (palette === 'spectrum') return [SPECTRUM[5], SPECTRUM[0], SPECTRUM[4], SPECTRUM[2], SPECTRUM[6], SPECTRUM[3]];
  if (palette === 'mono') {
    const g = dark ? ['#9a9aa6', '#6c6c78', '#b8b8c4'] : ['#8a8a96', '#b0b0bc', '#6c6c78'];
    return [...g, ...g];
  }
  const a = greyish(primary) ? VIOLET : primary;
  const b = secondary && !greyish(secondary) && secondary !== primary ? secondary : greyish(primary) ? CYAN : adjustHue(150, a);
  const c = adjustHue(-50, a);
  return [a, b, c, adjustHue(40, b), a, b];
};

// ------------------------------------------------------------------ the arts

const W = 1600;
const H = 900;

const Waves = () => {
  // one period is W wide; the path spans 2W so a translate by -W loops without a seam
  const wave = (y: number, amp: number, phase: number) => {
    let d = `M 0 ${y}`;
    for (let x = 0; x <= 2 * W; x += 40) {
      const k = (x / W) * Math.PI * 2;
      d += ` L ${x} ${(y + Math.sin(k + phase) * amp + Math.sin(k * 2 + phase * 1.7) * amp * 0.35).toFixed(1)}`;
    }
    return d;
  };
  const layers = [
    { amp: 34, c: 'var(--bd-1)', dur: 48, fill: 0.16, phase: 0, y: 560 },
    { amp: 42, c: 'var(--bd-2)', dur: 62, fill: 0.13, phase: 1.6, y: 640 },
    { amp: 28, c: 'var(--bd-3)', dur: 40, fill: 0.12, phase: 3.1, y: 720 },
    { amp: 22, c: 'var(--bd-1)', dur: 76, fill: 0.1, phase: 4.4, y: 790 },
  ];
  return (
    <svg preserveAspectRatio="xMidYMax slice" viewBox={`0 0 ${W} ${H}`}>
      {layers.map((l, i) => (
        <g className="lobe-bd-drift" key={i} style={{ '--d': `${l.dur}s`, '--x': `-${W}px` } as CSSProperties}>
          <path d={`${wave(l.y, l.amp, l.phase)} L ${2 * W} ${H} L 0 ${H} Z`} fill={l.c} fillOpacity={l.fill} />
          <path d={wave(l.y, l.amp, l.phase)} fill="none" stroke={l.c} strokeOpacity={0.55} strokeWidth={1.4} />
          <path d={wave(l.y - 26, l.amp * 0.8, l.phase + 0.5)} fill="none" stroke={l.c} strokeOpacity={0.22} strokeWidth={1} />
        </g>
      ))}
    </svg>
  );
};

const Bulbs = () => {
  const rnd = seeded(11);
  const bulbs = Array.from({ length: 16 }, (_, i) => ({
    c: `var(--bd-${(i % 3) + 1})`,
    dur: 14 + rnd() * 16,
    r: 22 + rnd() * rnd() * 110,
    x: rnd() * 100,
    y: rnd() * 100,
  }));
  return (
    <>
      {bulbs.map((b, i) => (
        <span
          className="lobe-bd-bulb"
          key={i}
          style={
            {
              '--c': b.c,
              '--d': `${b.dur.toFixed(1)}s`,
              '--delay': `${(-b.dur * (i / bulbs.length)).toFixed(1)}s`,
              'height': b.r * 2,
              'left': `${b.x}%`,
              'top': `${b.y}%`,
              'width': b.r * 2,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
};

const Abstract = () => (
  <svg preserveAspectRatio="xMidYMid slice" viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <pattern height="14" id="lobe-bd-stripes" patternTransform="rotate(45)" patternUnits="userSpaceOnUse" width="14">
        <rect fill="var(--bd-2)" height="14" width="5" />
      </pattern>
    </defs>
    <circle cx="1310" cy="150" fill="var(--bd-1)" fillOpacity="0.22" r="190" />
    <circle cx="1310" cy="150" fill="none" r="250" stroke="var(--bd-1)" strokeOpacity="0.35" strokeWidth="1.5" />
    <g className="lobe-bd-spin" style={{ '--d': '160s', 'transformOrigin': '220px 700px' } as CSSProperties}>
      <circle cx="220" cy="700" fill="none" r="150" stroke="var(--bd-2)" strokeDasharray="2 14" strokeOpacity="0.6" strokeWidth="6" />
      <path d="M 70 700 A 150 150 0 0 1 370 700 Z" fill="var(--bd-3)" fillOpacity="0.2" />
    </g>
    <path
      d="M 860 760 C 760 640 900 560 1020 600 C 1150 640 1200 520 1300 600 C 1420 690 1300 860 1160 840 C 1040 825 960 880 860 760 Z"
      fill="var(--bd-3)"
      fillOpacity="0.16"
    />
    <rect fill="url(#lobe-bd-stripes)" height="170" opacity="0.32" rx="16" transform="rotate(-12 560 200)" width="260" x="430" y="110" />
    <polyline
      fill="none"
      points="90,180 140,130 190,180 240,130 290,180 340,130"
      stroke="var(--bd-1)"
      strokeLinejoin="round"
      strokeOpacity="0.55"
      strokeWidth="5"
    />
    <path d="M 1500 520 L 1580 660 L 1420 660 Z" fill="none" stroke="var(--bd-2)" strokeOpacity="0.5" strokeWidth="3" />
    <g fill="var(--bd-2)" fillOpacity="0.45">
      {Array.from({ length: 30 }, (_, i) => (
        <circle cx={700 + (i % 6) * 22} cy={430 + Math.floor(i / 6) * 22} key={i} r="3" />
      ))}
    </g>
    <line stroke="var(--bd-1)" strokeOpacity="0.25" strokeWidth="1.5" x1="0" x2={W} y1="470" y2="330" />
  </svg>
);

const Topo = () => {
  const rnd = seeded(29);
  const centres = [
    { n: 11, r0: 30, step: 34, x: 1180, y: 260 },
    { n: 8, r0: 24, step: 36, x: 330, y: 690 },
  ];
  const rings: { c: string; d: string; o: number }[] = [];
  for (const [ci, c] of centres.entries()) {
    const wob = Array.from({ length: 4 }, () => ({ a: rnd() * 0.22, f: 2 + Math.floor(rnd() * 3), p: rnd() * 6.28 }));
    for (let k = 0; k < c.n; k++) {
      const r = c.r0 + k * c.step;
      let d = '';
      for (let s = 0; s <= 72; s++) {
        const t = (s / 72) * Math.PI * 2;
        const rr = r * (1 + wob.reduce((sum, w) => sum + w.a * Math.sin(w.f * t + w.p + k * 0.15), 0) * 0.5);
        d += `${s ? 'L' : 'M'} ${(c.x + Math.cos(t) * rr * 1.25).toFixed(1)} ${(c.y + Math.sin(t) * rr).toFixed(1)} `;
      }
      rings.push({ c: `var(--bd-${ci + 1})`, d: `${d}Z`, o: 0.55 - (k / c.n) * 0.35 });
    }
  }
  return (
    <svg preserveAspectRatio="xMidYMid slice" viewBox={`0 0 ${W} ${H}`}>
      {rings.map((r, i) => (
        <path d={r.d} fill="none" key={i} stroke={r.c} strokeOpacity={r.o} strokeWidth={i % 5 === 0 ? 1.8 : 1} />
      ))}
    </svg>
  );
};

const Mesh = () => (
  <>
    {[
      { c: 'var(--bd-1)', d: 38, h: 70, l: -10, t: -20, w: 60 },
      { c: 'var(--bd-2)', d: 46, h: 60, l: 55, t: 45, w: 55 },
      { c: 'var(--bd-3)', d: 52, h: 50, l: 60, t: -15, w: 45 },
      { c: 'var(--bd-4)', d: 44, h: 55, l: 5, t: 55, w: 50 },
    ].map((b, i) => (
      <span
        className="lobe-bd-blob"
        key={i}
        style={
          {
            '--c': b.c,
            '--d': `${b.d}s`,
            'height': `${b.h}%`,
            'left': `${b.l}%`,
            'top': `${b.t}%`,
            'width': `${b.w}%`,
          } as CSSProperties
        }
      />
    ))}
  </>
);

interface BackdropProps {
  art: BackdropArt;
  colors: string[];
  /** still: no drift */
  motion: boolean;
  /** inside a settings card instead of over the page */
  preview?: boolean;
  /** 0-100 */
  strength: number;
}

export const BackdropLayer = memo<BackdropProps>(({ art, colors, motion, preview, strength }) => {
  const { styles, cx } = useStyles();
  const vars = {
    '--bd-1': colors[0],
    '--bd-2': colors[1],
    '--bd-3': colors[2],
    '--bd-4': colors[3],
    '--bd-strength': String(Math.max(5, Math.min(100, strength)) / 100),
  } as CSSProperties;
  if (art === 'none' || art === 'glow') return null;
  return (
    <div
      aria-hidden
      className={cx(styles.layer, preview && styles.preview, !motion && styles.still, `lobe-bd-${art}`)}
      data-lobe-backdrop={art}
      style={vars}
    >
      {art === 'mesh' && <Mesh />}
      {art === 'dots' && <div className="lobe-bd-pattern" />}
      {art === 'grid' && <div className="lobe-bd-pattern" />}
      {art === 'waves' && <Waves />}
      {art === 'bulbs' && <Bulbs />}
      {art === 'abstract' && <Abstract />}
      {art === 'topo' && <Topo />}
    </div>
  );
});

/** The page's layer, from the settings. */
const Backdrop = memo<{ setting: WebuiSetting }>(({ setting }) => {
  const theme = useTheme();
  const colors = useMemo(
    () =>
      backdropColors(
        setting.backdropPalette || 'theme',
        theme.colorPrimary,
        setting.colorMode && setting.colorMode !== 'mono' ? theme.colorInfo : undefined,
        theme.isDarkMode,
      ),
    [setting.backdropPalette, setting.colorMode, theme.colorPrimary, theme.colorInfo, theme.isDarkMode],
  );
  const motion =
    setting.backdropMotion !== false &&
    setting.motionLevel !== 'off' &&
    !setting.liteAnimation &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return (
    <BackdropLayer
      art={setting.backdropArt || 'glow'}
      colors={colors}
      motion={motion}
      strength={setting.backdropStrength ?? 60}
    />
  );
});

export default Backdrop;
