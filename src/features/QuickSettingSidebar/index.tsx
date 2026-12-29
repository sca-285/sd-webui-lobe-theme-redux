import {
  type DivProps,
  DraggablePanel,
  DraggablePanelContainer,
  DraggablePanelHeader,
  LayoutSidebarInner,
} from '@lobehub/ui';
import isEqual from 'fast-deep-equal';
import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCompact } from '@/hooks/useCompact';
import { useTouchPanel } from '@/hooks/useTouchPanel';
import { bus } from '@/features/Tools/bus';
import { selectors, useAppStore } from '@/store';

import { cxSheet, isTight, startsFloating } from '../Mobile/sheet';
import Inner from './Inner';
import { useStyles } from './style';

export interface QuickSettingSidebarProps extends DivProps {
  headerHeight: number;
}

const QuickSettingSidebar = memo<QuickSettingSidebarProps>(({ headerHeight }) => {
  const mobile = useCompact();
  const setting = useAppStore(selectors.currentSetting, isEqual);
  const [expand, setExpand] = useState<boolean>(setting.sidebarExpand && !isTight(setting.layoutPreset));
  const [pin, setPin] = useState<boolean>(
    setting.sidebarFixedMode === 'fixed' && !startsFloating(setting.layoutPreset),
  );
  const [width, setWidth] = useState<number>(setting.sidebarWidth);
  const { styles, theme } = useStyles({ headerHeight, width });
  const { t } = useTranslation();

  // on a phone: a sheet over the page, opened from the bar at the bottom
  const [sheet, setSheet] = useState(false);
  useEffect(() => bus.on('open:sheet', (name) => setSheet(name === 'quick')), []);
  useEffect(() => {
    if (!mobile) setSheet(false);
  }, [mobile]);

  const mode = mobile ? 'fixed' : pin ? 'fixed' : 'float';
  const side = setting.sidebarSwap ? 'right' : 'left';
  const touch = useTouchPanel(mode === 'float', expand, setExpand);

  return (
    <DraggablePanel
      className={mobile ? cxSheet(sheet, side) : undefined}
      defaultSize={{ width: setting.sidebarWidth }}
      expand={mobile || expand}
      expandable={!mobile}
      minWidth={setting.sidebarWidth}
      mode={mode}
      onExpandChange={setExpand}
      onSizeChange={(_, size) => size?.width && setWidth(Number.parseInt(String(size.width)))}
      // not pinned, it opens on hover, which a touch screen does not have
      pin={mobile || pin || touch}
      placement={side}
      showHandlerWhenUnexpand={touch}
      style={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <LayoutSidebarInner>
        <DraggablePanelContainer
          className={styles.container}
          style={
            mode === 'float' ?
              { background: theme.colorBgContainer, minWidth: setting.sidebarWidth } :
              { minWidth: setting.sidebarWidth }
          }
        >
          <DraggablePanelHeader
            pin={pin}
            position={side}
            setExpand={mobile ? () => bus.emit('open:sheet', undefined) : setExpand}
            setPin={setPin}
            title={t('sidebar.quickSetting')}
          />
          <Inner />
        </DraggablePanelContainer>
      </LayoutSidebarInner>
    </DraggablePanel>
  );
});

export default QuickSettingSidebar;
