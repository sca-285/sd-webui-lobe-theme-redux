/**
 * Background art: a quiet layer behind the whole interface (Theme Settings >
 * Effects > Background art), not the start-up splash.
 *
 * One fixed layer under everything, pointer-events off, drawn with CSS
 * gradients and inline SVG in two or three colours: the theme's own (primary and
 * second accent), the calm spectrum, or plain grey. Inline SVG reads the
 * colours from CSS variables, so nothing is rasterised and a colour change needs
 * no redraw. The slow drift stops with "UI animations: Off", Reduce animation
 * and the system's reduced-motion setting, and on phones, which are kept busy by it.
 */
import { useTheme } from 'antd-style';
import { adjustHue, parseToHsl } from 'polished';
import { type CSSProperties, memo, useMemo } from 'react';

import { useCompact } from '@/hooks/useCompact';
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
  'aurora',
  'stars',
  'ripples',
  'rain',
  'none',
];

/** Arts that are about their motion: the settings card plays them under the pointer. */
export const LIVE_ARTS = new Set<BackdropArt>(['aurora', 'stars', 'ripples', 'rain']);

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

// ---- the moving ones: only transform and opacity change, so the page is never repainted

const Aurora = () => (
  <>
    {[
      { c: 1, d: 19, h: 78, l: 2, r: -14, w: 20 },
      { c: 2, d: 26, h: 92, l: 18, r: 9, w: 24 },
      { c: 3, d: 22, h: 70, l: 38, r: -7, w: 18 },
      { c: 1, d: 29, h: 88, l: 53, r: 12, w: 26 },
      { c: 4, d: 24, h: 74, l: 74, r: -10, w: 20 },
      { c: 2, d: 33, h: 60, l: 86, r: 6, w: 18 },
    ].map((b, i) => (
      <span
        className="lobe-bd-curtain"
        key={i}
        style={
          {
            '--c': `var(--bd-${b.c})`,
            '--d': `${b.d}s`,
            '--delay': `${-b.d * 0.17 * (i + 1)}s`,
            '--r': `${b.r}deg`,
            'height': `${b.h}%`,
            'left': `${b.l}%`,
            'width': `${b.w}%`,
          } as CSSProperties
        }
      />
    ))}
  </>
);

const Stars = () => {
  const rnd = seeded(47);
  const layers = [
    { d: 5, n: 110, r: 1.5, t: 300 },
    { d: 8, n: 60, r: 2.3, t: 210 },
    { d: 11, n: 24, r: 3.4, t: 150 },
  ].map((l) => ({
    ...l,
    stars: Array.from({ length: l.n }, () => ({ c: 1 + Math.floor(rnd() * 4), r: l.r * (0.7 + rnd() * 0.6), x: rnd() * W, y: rnd() * H })),
  }));
  return (
    <>
      {layers.map((l, i) => (
        <svg className="lobe-bd-twinkle" key={i} preserveAspectRatio="xMidYMid slice" style={{ '--d': `${l.d}s`, '--delay': `${-l.d * 0.3 * i}s` } as CSSProperties} viewBox={`0 0 ${W} ${H}`}>
          {/* drawn twice, a width apart: the drift by one width has no seam */}
          <g className="lobe-bd-drift" style={{ '--d': `${l.t}s`, '--x': `-${W}px` } as CSSProperties}>
            {[0, W].map((dx) =>
              l.stars.map((s, k) => (
                <circle cx={(s.x + dx).toFixed(1)} cy={s.y.toFixed(1)} fill={`color-mix(in srgb, var(--bd-${s.c}) 55%, var(--bd-star))`} key={`${dx}-${k}`} r={s.r.toFixed(2)} />
              )),
            )}
          </g>
        </svg>
      ))}
      {[
        { c: 1, d: 11, x: 62, y: 6 },
        { c: 2, d: 17, x: 88, y: 24 },
        { c: 3, d: 23, x: 36, y: 12 },
      ].map((m, i) => (
        <span
          className="lobe-bd-meteor"
          key={i}
          style={{ '--c': `var(--bd-${m.c})`, '--d': `${m.d}s`, '--delay': `${-m.d * 0.9 + i * 2}s`, 'left': `${m.x}%`, 'top': `${m.y}%` } as CSSProperties}
        />
      ))}
    </>
  );
};

const Ripples = () => (
  <>
    {[
      { c: 1, d: 13, s: 900, x: 76, y: 28 },
      { c: 2, d: 17, s: 720, x: 18, y: 70 },
      { c: 3, d: 15, s: 560, x: 46, y: 92 },
      { c: 4, d: 19, s: 480, x: 30, y: 12 },
    ].flatMap((p, i) =>
      Array.from({ length: 4 }, (_, k) => (
        <span
          className="lobe-bd-ring"
          key={`${i}-${k}`}
          style={
            {
              '--c': `var(--bd-${p.c})`,
              '--d': `${p.d}s`,
              '--delay': `${(-p.d * (k / 4) - i * 1.7).toFixed(1)}s`,
              'height': p.s,
              'left': `${p.x}%`,
              'top': `${p.y}%`,
              'width': p.s,
            } as CSSProperties
          }
        />
      )),
    )}
  </>
);

const Rain = () => {
  const rnd = seeded(83);
  return (
    <>
      {Array.from({ length: 52 }, (_, i) => {
        const near = rnd();
        const d = 14 - near * 8;
        return (
          <span
            className="lobe-bd-drop"
            key={i}
            style={
              {
                '--c': `var(--bd-${(i % 4) + 1})`,
                '--d': `${d.toFixed(1)}s`,
                '--delay': `${(-d * rnd()).toFixed(1)}s`,
                'height': 90 + near * 150,
                'left': `${(((i + rnd() * 0.8) / 52) * 100).toFixed(1)}%`,
                'opacity': 0.5 + near * 0.5,
                'width': 1.6 + near * 2,
              } as CSSProperties
            }
          />
        );
      })}
    </>
  );
};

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
      className={cx(styles.layer, preview && styles.preview, LIVE_ARTS.has(art) && 'lobe-bd-live', !motion && styles.still, `lobe-bd-${art}`)}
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
      {art === 'aurora' && <Aurora />}
      {art === 'stars' && <Stars />}
      {art === 'ripples' && <Ripples />}
      {art === 'rain' && <Rain />}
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
  const compact = useCompact();
  const motion =
    !(compact && window.matchMedia?.('(pointer: coarse)').matches) &&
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
