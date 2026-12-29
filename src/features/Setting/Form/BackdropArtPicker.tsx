import { createStyles, useTheme } from 'antd-style';
import { memo, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { BACKDROP_ARTS, type BackdropArt, BackdropLayer, type BackdropPalette, LIVE_ARTS, backdropColors } from '@/features/Backdrop';

const useStyles = createStyles(({ css, token }) => ({
  active: css`
    border-color: ${token.colorPrimary} !important;
    box-shadow: 0 0 0 1px ${token.colorPrimary};
  `,
  card: css`
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 5px;
    width: 100% !important;
    min-width: 0 !important;
    height: auto !important;
    padding: 4px !important;
    background: ${token.colorFillQuaternary};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
    transition: border-color 150ms ${token.motionEaseOut};
    &:hover {
      border-color: ${token.colorBorder};
    }
  `,
  label: css`
    font-size: 12px;
    font-weight: 600;
    color: ${token.colorText};
    text-align: center;
  `,
  list: css`
    display: grid;
    grid-template-columns: repeat(3, 116px);
    gap: 6px;
    justify-content: end;
  `,
  thumb: css`
    position: relative;
    overflow: hidden;
    height: 64px;
    background: ${token.colorBgLayout};
    border-radius: ${token.borderRadius}px;
  `,
}));

interface Props {
  onChange?: (value: BackdropArt) => void;
  palette?: BackdropPalette;
  strength?: number;
  value?: BackdropArt;
}

/** Cards with the real art, small and still, in the chosen colours; the moving ones play under the pointer. */
const BackdropArtPicker = memo<Props>(({ value, onChange, palette = 'theme', strength = 60 }) => {
  const { styles, cx } = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();
  const [hovered, setHovered] = useState<BackdropArt>();
  const colors = useMemo(
    () => backdropColors(palette, theme.colorPrimary, theme.colorInfo, theme.isDarkMode),
    [palette, theme.colorPrimary, theme.colorInfo, theme.isDarkMode],
  );
  const glow = `radial-gradient(60% 90% at 80% 0%, ${colors[0]}55, transparent 70%), radial-gradient(40% 70% at 55% 0%, ${colors[1]}44, transparent 70%)`;
  return (
    <div className={styles.list}>
      {BACKDROP_ARTS.map((art) => (
        <button
          className={cx(styles.card, value === art && styles.active)}
          key={art}
          onClick={() => onChange?.(art)}
          onPointerEnter={() => setHovered(art)}
          onPointerLeave={() => setHovered(undefined)}
          type={'button'}
        >
          <div className={styles.thumb} style={art === 'glow' ? { backgroundImage: glow } : undefined}>
            <BackdropLayer art={art} colors={colors} motion={hovered === art && LIVE_ARTS.has(art)} preview strength={Math.max(strength, 90)} />
          </div>
          <span className={styles.label}>{t(`setting.backdropArt.${art}` as any) as string}</span>
        </button>
      ))}
    </div>
  );
});

export default BackdropArtPicker;
