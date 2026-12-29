import { createGlobalStyle, css } from 'antd-style';

import { COMPACT_QUERY } from '@/hooks/useCompact';

/** Height of the bar without the strip under it that phones keep for their own gestures. */
export const BAR_HEIGHT = 64;
const HEADER_HEIGHT = 64;

/** Phones only. Everything is by id or by the theme's own classes, so it holds on Gradio 3, 4 and 6. */
export const PhoneStyle = createGlobalStyle(
  ({ theme }) => css`
    @media ${COMPACT_QUERY} {
      html {
        --lobe-bar: calc(${BAR_HEIGHT}px + env(safe-area-inset-bottom, 0px));

        -webkit-text-size-adjust: 100%;
        scroll-padding-top: ${HEADER_HEIGHT + 8}px;
      }

      html body {
        overflow-x: clip;
      }

      /* the sidebars, as sheets between the header and the bar */
      aside.lobe-sheet {
        pointer-events: none;

        position: fixed !important;
        z-index: 900 !important;
        inset: ${HEADER_HEIGHT}px 0 0;
        transform: translateY(24px);

        visibility: hidden;

        width: min(100vw, 480px) !important;
        height: auto !important;

        opacity: 0;
        background: ${theme.colorBgLayout};
        border: 0 !important;

        transition:
          opacity 180ms,
          transform 180ms,
          visibility 0s 180ms;
      }

      aside.lobe-sheet-left {
        inset-inline-end: auto;
      }

      aside.lobe-sheet-right {
        inset-inline-start: auto;
      }

      aside.lobe-sheet-open {
        pointer-events: auto;
        transform: none;
        visibility: visible;
        opacity: 1;
        transition:
          opacity 180ms,
          transform 180ms;
      }

      aside.lobe-sheet > div,
      aside.lobe-sheet > div > div,
      aside.lobe-sheet > div > div > div {
        width: 100% !important;
        min-width: 0 !important;
        max-width: none !important;
        height: 100% !important;
        max-height: none !important;
      }

      /* the edge that resizes it on a wide screen took half of its height */
      aside.lobe-sheet > div > div + div {
        display: none;
      }

      #reforge_presets_bar {
        box-sizing: border-box;
        padding-inline: 8px !important;
      }

      html:has(.lobe-phone-bar) {
        aside.lobe-sheet {
          inset-block-end: var(--lobe-bar);
        }

        body {
          padding-bottom: var(--lobe-bar) !important;
        }

        /* the bar has Generate; Interrupt and Skip still show here while a job runs */
        #txt2img_generate,
        #img2img_generate {
          display: none !important;
        }

        &.lobe-phone-busy #txt2img_generate,
        &.lobe-phone-busy #img2img_generate {
          visibility: hidden;
          display: flex !important;
        }

        .ant-notification-bottomRight {
          inset-block-end: var(--lobe-bar) !important;
        }
      }

      /* one column */
      #txt2img_settings,
      #img2img_settings,
      #txt2img_results,
      #img2img_results,
      #extras_results {
        min-width: 0 !important;
        max-width: 100% !important;
      }

      /* not display: none, it holds a column of the row's grid */
      .resize-handle {
        pointer-events: none;
        visibility: hidden;
      }

      /* wide things scroll inside themselves */
      .tab-nav,
      .tab-wrapper > [role='tablist'] {
        scrollbar-width: none;
        overflow-x: auto !important;
        flex-wrap: nowrap !important;
      }

      .ant-modal {
        max-width: calc(100vw - 16px) !important;
        margin-inline: auto !important;
      }

      .ant-modal .ant-modal-body {
        max-height: calc(100dvh - 140px);
        overflow-y: auto;
      }
    }

    /* fingers */
    @media (pointer: coarse) {
      input[type='range'] {
        touch-action: pan-y;
      }

      /* the sidebars' handles: seen without hovering, and wide enough for a thumb */
      .draggable-panel-toggle > div {
        height: 72px !important;
        margin-block-start: -36px !important;
      }

      .draggable-panel-toggle > div::before {
        content: '';
        position: absolute;
        inset: -8px -12px;
      }

      [id$='2img_tools'] button,
      #image_buttons_txt2img button,
      #image_buttons_img2img button {
        min-height: 40px;
      }
    }
  `,
);
