import {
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
import { type DivProps } from '@/types';

import { cxSheet, isTight, startsFloating } from '../Mobile/sheet';
import Inner from './Inner';
import { useStyles } from './style';

export interface ExtraNetworkSidebarProps extends DivProps {
  headerHeight: number;
}

const ExtraNetworkSidebar = memo<ExtraNetworkSidebarProps>(({ headerHeight }) => {
  const mobile = useCompact();
  const setting = useAppStore(selectors.currentSetting, isEqual);
  const [expand, setExpand] = useState<boolean>(setting.extraNetworkSidebarExpand && !isTight(setting.layoutPreset));
  const [pin, setPin] = useState<boolean>(
    setting.extraNetworkFixedMode === 'fixed' && !startsFloating(setting.layoutPreset),
  );
  const { styles, theme } = useStyles({ headerHeight });
  const { t } = useTranslation();

  // on a phone: a sheet over the page, opened from the bar at the bottom
  const [sheet, setSheet] = useState(false);
  useEffect(() => bus.on('open:sheet', (name) => setSheet(name === 'networks')), []);
  useEffect(() => {
    if (!mobile) setSheet(false);
  }, [mobile]);

  const mode = mobile ? 'fixed' : pin ? 'fixed' : 'float';
  const side = setting.sidebarSwap ? 'left' : 'right';
  const touch = useTouchPanel(mode === 'float', expand, setExpand);

  return (
    <DraggablePanel
      className={mobile ? cxSheet(sheet, side) : undefined}
      defaultSize={{ width: setting.extraNetworkSidebarWidth }}
      expand={mobile || expand}
      expandable={!mobile}
      minWidth={setting.extraNetworkSidebarWidth}
      mode={mode}
      onExpandChange={setExpand}
      // not pinned, it opens on hover, which a touch screen does not have
      pin={mobile || pin || touch}
      placement={side}
      showHandlerWhenUnexpand={touch}
    >
      <LayoutSidebarInner>
        <DraggablePanelContainer
          className={styles.container}
          style={
            mode === 'float' ?
              { background: theme.colorBgContainer, minWidth: setting.extraNetworkSidebarWidth } :
              { minWidth: setting.extraNetworkSidebarWidth }
          }
        >
          <DraggablePanelHeader
            pin={pin}
            position={side}
            setExpand={mobile ? () => bus.emit('open:sheet', undefined) : setExpand}
            setPin={setPin}
            title={t('sidebar.extraNetwork')}
          />
          <Inner />
        </DraggablePanelContainer>
      </LayoutSidebarInner>
    </DraggablePanel>
  );
});

export default ExtraNetworkSidebar;
