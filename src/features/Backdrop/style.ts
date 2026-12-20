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
      *,
      & {
        animation: none !important;
      }
    `,
  };
});
