import { createStyles, keyframes } from 'antd-style';

const drift = keyframes`
  to {
    transform: translateX(var(--x, -1600px));
  }
`;

const float = keyframes`
  0%, 100% {
    transform: translate(-50%, -50%) translateY(0) scale(1);
  }

  50% {
    transform: translate(-50%, -50%) translateY(-28px) scale(1.06);
  }
`;

const flicker = keyframes`
  0%, 100% {
    opacity: 0.75;
  }

  50% {
    opacity: 1;
  }
`;

const wander = keyframes`
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }

  33% {
    transform: translate(10%, 8%) scale(1.08);
  }

  66% {
    transform: translate(-8%, 10%) scale(0.94);
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const pan = keyframes`
  to {
    background-position:
      0 0,
      240px 120px;
  }
`;

const sway = keyframes`
  0%, 100% {
    transform: translateX(-14%) skewX(var(--r)) scaleY(0.86);
    opacity: 0.45;
  }

  35% {
    transform: translateX(12%) skewX(calc(var(--r) * -0.6)) scaleY(1.06);
    opacity: 0.95;
  }

  70% {
    transform: translateX(26%) skewX(calc(var(--r) * 0.5)) scaleY(0.94);
    opacity: 0.6;
  }
`;

const twinkle = keyframes`
  0%, 100% {
    opacity: 0.4;
  }

  50% {
    opacity: 1;
  }
`;

const meteor = keyframes`
  0%, 86% {
    transform: rotate(-32deg) translateX(0);
    opacity: 0;
  }

  88% {
    opacity: 1;
  }

  100% {
    transform: rotate(-32deg) translateX(-900px);
    opacity: 0;
  }
`;

const ripple = keyframes`
  0% {
    transform: translate(-50%, -50%) scale(0.04);
    opacity: 0;
  }

  10% {
    opacity: 1;
  }

  60% {
    opacity: 0.7;
  }

  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
  }
`;

const fall = keyframes`
  from {
    transform: translateY(-260px);
  }

  to {
    transform: translateY(100cqh);
  }
`;

export const useStyles = createStyles(({ css, isDarkMode }) => {
  // the same strength reads stronger on a light page
  const base = isDarkMode ? 1 : 0.7;
  return {
    layer: css`
      pointer-events: none;

      position: fixed;
      z-index: 0;
      inset: 0;

      overflow: hidden;
      contain: strict;

      opacity: calc(var(--bd-strength, 0.6) * ${base});

      svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }

      /* ---- waves */
      .lobe-bd-drift {
        animation: ${drift} var(--d, 60s) linear infinite;
      }

      /* ---- glow bulbs: a bright core in a soft halo, floating */
      .lobe-bd-bulb {
        position: absolute;
        transform: translate(-50%, -50%);

        border-radius: 50%;
        background: radial-gradient(
          circle,
          color-mix(in srgb, var(--c) 90%, #fff) 0 6%,
          color-mix(in srgb, var(--c) 55%, transparent) 14%,
          color-mix(in srgb, var(--c) 18%, transparent) 42%,
          transparent 70%
        );

        animation:
          ${float} var(--d, 20s) ease-in-out var(--delay, 0s) infinite,
          ${flicker} calc(var(--d, 20s) / 3) ease-in-out var(--delay, 0s) infinite;
      }

      /* ---- mesh: four large blurred blobs wandering */
      .lobe-bd-blob {
        position: absolute;
        border-radius: 50%;
        background: radial-gradient(closest-side, var(--c), transparent);
        filter: blur(40px);
        opacity: 0.55;
        animation: ${wander} var(--d, 40s) ease-in-out infinite;
      }

      /* ---- abstract */
      .lobe-bd-spin {
        animation: ${spin} var(--d, 120s) linear infinite;
      }

      /* ---- dots and grid: a two-colour gradient seen through a pattern, fading out */
      .lobe-bd-pattern {
        position: absolute;
        inset: -120px;

        background:
          radial-gradient(60% 70% at 80% 10%, var(--bd-1), transparent 70%),
          radial-gradient(55% 60% at 10% 90%, var(--bd-2), transparent 70%),
          ${isDarkMode ? 'rgb(255 255 255 / 24%)' : 'rgb(0 0 0 / 18%)'};
        mask-composite: intersect;
        animation: ${pan} 90s linear infinite;
      }

      &.lobe-bd-dots .lobe-bd-pattern {
        mask-image:
          radial-gradient(circle, #000 1.1px, transparent 1.7px),
          radial-gradient(90% 90% at 60% 40%, #000 20%, transparent 85%);
        mask-size:
          24px 24px,
          100% 100%;
      }

      &.lobe-bd-grid .lobe-bd-pattern {
        /* the fade, over vertical OR horizontal lines */
        mask-image:
          radial-gradient(85% 85% at 50% 40%, #000 15%, transparent 85%),
          linear-gradient(90deg, #000 1px, transparent 1px),
          linear-gradient(#000 1px, transparent 1px);
        mask-size:
          100% 100%,
          48px 48px,
          48px 48px;
        mask-composite: intersect, add;
      }

      /* ---- aurora: soft curtains hanging from the top, swaying */
      .lobe-bd-curtain {
        position: absolute;
        top: -12%;
        transform-origin: top;

        background: linear-gradient(
          to bottom,
          transparent,
          color-mix(in srgb, var(--c) 75%, transparent) 30%,
          color-mix(in srgb, var(--c) 35%, transparent) 62%,
          transparent
        );
        filter: blur(34px);

        animation: ${sway} var(--d, 24s) ease-in-out var(--delay, 0s) infinite;
      }

      /* ---- stars: three depths drifting and twinkling, a shooting star now and then */
      &.lobe-bd-stars {
        --bd-star: ${isDarkMode ? '#fff' : '#445'};

        background:
          radial-gradient(50% 60% at 78% 12%, color-mix(in srgb, var(--bd-1) 26%, transparent), transparent),
          radial-gradient(45% 55% at 14% 84%, color-mix(in srgb, var(--bd-2) 18%, transparent), transparent);
      }

      .lobe-bd-twinkle {
        animation: ${twinkle} var(--d, 8s) ease-in-out var(--delay, 0s) infinite;
      }

      .lobe-bd-meteor {
        position: absolute;

        width: 220px;
        height: 3px;
        border-radius: 2px;

        background: linear-gradient(to right, color-mix(in srgb, var(--c) 60%, var(--bd-star)), transparent);

        animation: ${meteor} var(--d, 14s) ease-in var(--delay, 0s) infinite;
      }

      /* ---- ripples: rings opening on still water */
      .lobe-bd-ring {
        position: absolute;
        border: 2.5px solid var(--c);
        border-radius: 50%;
        box-shadow:
          0 0 40px color-mix(in srgb, var(--c) 45%, transparent),
          inset 0 0 60px color-mix(in srgb, var(--c) 32%, transparent);
        animation: ${ripple} var(--d, 15s) cubic-bezier(0.2, 0.55, 0.5, 1) var(--delay, 0s) infinite;
      }

      /* ---- rain: thin streaks of light, near ones longer and faster */
      &.lobe-bd-rain {
        container-type: size;
        background: linear-gradient(to top, color-mix(in srgb, var(--bd-1) 20%, transparent), transparent 55%);
      }

      .lobe-bd-drop {
        position: absolute;
        top: 0;
        border-radius: 2px;
        background: linear-gradient(to bottom, transparent, var(--c) 85%, color-mix(in srgb, var(--c) 40%, ${isDarkMode ? '#fff' : '#000'}));
        filter: drop-shadow(0 0 5px var(--c));
        animation: ${fall} var(--d, 9s) linear var(--delay, 0s) infinite;
      }

      &.lobe-bd-waves,
      &.lobe-bd-abstract,
      &.lobe-bd-topo {
        filter: saturate(1.1);
      }
    `,
    /* a settings card: the page-sized art, shrunk, so it looks as it will */
    preview: css`
      position: absolute;
      inset: 0 auto auto 0;
      transform: scale(0.25);
      transform-origin: 0 0;

      width: 400%;
      height: 400%;

      /* lines and dots keep their real size, or they vanish at a quarter */
      svg * {
        vector-effect: non-scaling-stroke;
      }

      &.lobe-bd-dots .lobe-bd-pattern {
        mask-image:
          radial-gradient(circle, #000 4.4px, transparent 6.8px),
          radial-gradient(90% 90% at 60% 40%, #000 20%, transparent 85%);
        mask-size:
          96px 96px,
          100% 100%;
      }

      &.lobe-bd-grid .lobe-bd-pattern {
        mask-image:
          radial-gradient(85% 85% at 50% 40%, #000 15%, transparent 85%),
          linear-gradient(90deg, #000 4px, transparent 4px),
          linear-gradient(#000 4px, transparent 4px);
        mask-size:
          100% 100%,
          192px 192px,
          192px 192px;
      }
    `,
    still: css`
      &:not(.lobe-bd-live) * {
        animation: none !important;
      }

      /* these look like nothing at their first frame: hold them where their delay puts them */
      &.lobe-bd-live * {
        animation-play-state: paused !important;
      }
    `,
  };
});
