import { useThemeMode } from 'antd-style';
import { memo } from 'react';

import { useHighlight } from '@/hooks/useHighlight';

import { useStyles } from '../style';

const SyntaxHighlighter = memo<{ children: string }>(({ children }) => {
  const { styles } = useStyles();
  const { isDarkMode } = useThemeMode();
  const { data } = useHighlight(children, isDarkMode);

  return <div className={styles.shiki} dangerouslySetInnerHTML={{ __html: data }} />;
});

export default SyntaxHighlighter;
