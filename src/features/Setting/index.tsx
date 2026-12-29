import { Modal, type ModalProps } from '@lobehub/ui';
import { useTheme } from 'antd-style';
import { memo, useState } from 'react';
import { Flexbox } from 'react-layout-kit';

import { useCompact } from '@/hooks/useCompact';
import FormAlerts from './Form/Alerts';
import FormAppearance from './Form/Appearance';
import FormEffects from './Form/Effects';
import Footer from './Form/Footer';
import FormLayout from './Form/Layout';
import FormRemote from './Form/Remote';
import FormSidebar from './Form/Sidebar';
import FormSplash from './Form/Splash';
import FormTools from './Form/Tools';
import Sidebar, { MobileSidebar, SettingsTabs } from './Sidebar';

export interface SettingProps {
  onCancel?: ModalProps['onCancel'];
  open?: ModalProps['open'];
}

const Setting = memo<SettingProps>(({ open, onCancel }) => {
  const [tab, setTab] = useState<SettingsTabs>(SettingsTabs.Appearance);
  const mobile = useCompact();
  const theme = useTheme();

  const content = (
    <>
      {tab === SettingsTabs.Appearance && <FormAppearance />}
      {tab === SettingsTabs.Effects && <FormEffects />}
      {tab === SettingsTabs.Layout && <FormLayout />}
      {tab === SettingsTabs.Sidebar && <FormSidebar />}
      {tab === SettingsTabs.Splash && <FormSplash />}
      {tab === SettingsTabs.Alerts && <FormAlerts />}
      {tab === SettingsTabs.Tools && <FormTools />}
      {tab === SettingsTabs.Remote && <FormRemote />}
    </>
  );

  return (
    <Modal
      allowFullscreen={true}
      footer={mobile && tab !== SettingsTabs.Remote ? <Footer /> : null}
      onCancel={onCancel}
      open={open}
      styles={{
        body: {
          display: 'flex',
          minHeight: 'min(75vh, 750px)',
          overflow: 'hidden',
          padding: 0,
          paddingBlock: 0,
        },
        content: {
          background: mobile ? theme.colorBgContainer : undefined,
          border: 'none',
          boxShadow: `0 0 0 1px ${theme.colorBorderSecondary}`,
        },
      }}
      title={false}
      width={1024}
    >
      {mobile ? (
        <Flexbox
          height={'100%'}
          style={{ overflow: 'hidden', position: 'relative' }}
          width={'100%'}
        >
          <div style={{ padding: 16 }}>
            <MobileSidebar setTab={setTab} tab={tab} />
          </div>
          <Flexbox
            height={'100%'}
            style={{ overflowX: 'hidden', overflowY: 'auto', position: 'relative' }}
            width={'100%'}
          >
            {content}
          </Flexbox>
        </Flexbox>
      ) : (
        <Flexbox horizontal width={'100%'}>
          <Sidebar setTab={setTab} tab={tab} />
          <Flexbox
            align={'center'}
            gap={64}
            style={{
              background: theme.isDarkMode ? theme.colorFillQuaternary : theme.colorBgElevated,
              minHeight: '100%',
              overflowX: 'hidden',
              overflowY: 'auto',
              paddingBlock: 40,
              paddingInline: 56,
            }}
            width={'100%'}
          >
            {content}
            {/* the remote door is set on the server at once: nothing to save */}
            {tab !== SettingsTabs.Remote && (
              <Flexbox width={'100%'}>
                <Footer />
              </Flexbox>
            )}
          </Flexbox>
        </Flexbox>
      )}
    </Modal>
  );
});

export default Setting;
