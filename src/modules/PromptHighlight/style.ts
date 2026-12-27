import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, cx, prefixCls }) => {
  const prefix = `${prefixCls}-highlighter`;
  return {
    // place, size, padding and text metrics are set inline, copied from the text area
    container: css`
      pointer-events: none;

      position: absolute;
      z-index: 1;

      overflow: hidden;

      box-sizing: border-box;
      margin: 0;
    `,
    shiki: cx(
      `${prefix}-shiki`,
      css`
        margin: 0;

        /* no metric of its own: a different width anywhere would move every character after it */
        && .shiki,
        && .shiki code,
        && .shiki span {
          overflow: visible;

          margin: 0 !important;
          padding: 0 !important;

          font: inherit !important;
          font-feature-settings: inherit !important;
          font-kerning: inherit !important;
          font-variant-ligatures: inherit !important;
          font-variation-settings: inherit !important;
          text-indent: inherit !important;
          text-rendering: inherit !important;
          text-transform: inherit !important;
          letter-spacing: inherit !important;
          word-break: inherit !important;
          overflow-wrap: inherit !important;
          white-space: inherit !important;
          tab-size: inherit !important;
          word-spacing: inherit !important;

          background: none !important;
          border: 0 !important;
        }
      `,
    ),
  };
});
