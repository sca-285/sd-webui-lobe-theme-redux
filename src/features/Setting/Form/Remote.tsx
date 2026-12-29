/**
 * Use the WebUI from a phone or another PC (scripts/lib/remote.py). Unlike the
 * other tabs this is not part of the theme's settings: every change goes to
 * the server at once, and only this PC's own browser may make one.
 */
import { Icon } from '@lobehub/ui';
import { Alert, Button, Input, InputNumber, QRCode, Segmented, Switch, message } from 'antd';
import { createStyles } from 'antd-style';
import { Copy, Dices, ExternalLink } from 'lucide-react';
import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type RemoteState, remoteApi } from '@/features/Tools/api';

const useStyles = createStyles(({ css, token }) => ({
  address: css`
    user-select: all;
    overflow-wrap: anywhere;
    font-family: ${token.fontFamilyCode};
    font-size: 15px;
  `,
  door: css`
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 24px;
    align-items: start;

    @media (max-width: 640px) {
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
    }
  `,
  hint: css`
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: ${token.colorTextDescription};
  `,
  root: css`
    display: flex;
    flex-direction: column;
    gap: 20px;

    box-sizing: border-box;
    width: 100%;

    h3 {
      margin: 0 0 4px;
      font-size: 15px;
      font-weight: 600;
    }

    @media (max-width: 767px) {
      padding: 0 16px 24px;
    }
  `,
  row: css`
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;
    align-items: center;
    justify-content: space-between;

    > :first-child {
      flex: 1 1 260px;
    }
  `,
  section: css`
    display: flex;
    flex-direction: column;
    gap: 16px;

    padding: 20px;

    background: ${token.colorBgContainer};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
  `,
  text: css`
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
    width: 100%;
  `,
}));

/** Copying needs a secure page; 127.0.0.1 is one, and this only works there anyway. */
const copy = async(text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

/** Easy to type on a phone: no signs, no letters that look alike. */
const suggest = () => {
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789';
  const values = crypto.getRandomValues(new Uint32Array(16));
  const text = [...values].map((value) => letters[value % letters.length]).join('');
  return text.replaceAll(/(.{4})(?=.)/g, '$1-');
};

const Remote = memo(() => {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const [toast, toastHolder] = message.useMessage();
  const [state, setState] = useState<RemoteState | 'missing'>();
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [port, setPort] = useState<number | null>();
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string>();
  const [code, setCode] = useState('');

  const load = useCallback(
    () =>
      remoteApi
        .get()
        .then(setState)
        .catch((error_) => {
          if (/404/.test(String(error_))) setState('missing');
        }),
    [],
  );

  // devices sign in and networks change while this is open
  useEffect(() => {
    load();
    const timer = window.setInterval(load, 4000);
    return () => window.clearInterval(timer);
  }, []);

  const live = state && state !== 'missing' ? state : undefined;
  const running = Boolean(live?.running);
  const devices = live?.devices?.length ?? 0;

  // a code works once: a new one after each sign-in, and before it runs out
  useEffect(() => {
    if (!running) {
      setCode('');
      return;
    }
    let alive = true;
    const renew = () =>
      remoteApi
        .pair()
        .then((pair) => alive && setCode(pair.code))
        .catch(() => undefined);
    renew();
    const timer = window.setInterval(renew, 4 * 60 * 1000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [running, devices, live?.port]);

  const change = async(what: Parameters<typeof remoteApi.change>[0]) => {
    setBusy(true);
    setError('');
    try {
      setState(await remoteApi.change(what));
      if (what.password) setPassword('');
      setPort(undefined);
    } catch (error_) {
      setError((error_ as Error).message);
    }
    setBusy(false);
  };

  if (!state) return <div className={styles.root} />;
  if (state === 'missing')
    return (
      <div className={styles.root}>
        <Alert message={t('remote.restart')} showIcon type="info" />
      </div>
    );

  if (state.remote)
    return (
      <div className={styles.root}>
        <div className={styles.section}>
          <h3>{t('remote.here')}</h3>
          <p className={styles.hint}>{t('remote.elsewhere')}</p>
          <div>
            <Button onClick={() => remoteApi.signOut().finally(() => location.replace('/'))}>
              {t('remote.signOutHere')}
            </Button>
          </div>
        </div>
      </div>
    );
  if (!state.manageable)
    return (
      <div className={styles.root}>
        <Alert message={t('remote.elsewhere')} showIcon type="info" />
      </div>
    );

  const address = state.addresses.find((entry) => entry.url === picked) || state.addresses[0];
  const hasTailscale = state.addresses.some((entry) => entry.kind === 'tailscale');
  const lanCount = state.addresses.filter((entry) => entry.kind === 'lan').length;

  return (
    <div className={styles.root}>
      {toastHolder}
      <div>
        <h3>{t('remote.title')}</h3>
        <p className={styles.hint}>{t('remote.desc')}</p>
      </div>
      {(error || state.error) && <Alert message={error || state.error} showIcon type="error" />}
      {state.openWithoutPassword && <Alert message={t('remote.listen')} showIcon type="warning" />}

      <div className={styles.section}>
        <div className={styles.row}>
          <div>
            <h3>{t('remote.password')}</h3>
            <p className={styles.hint}>{t('remote.passwordDesc')}</p>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (password) change({ password });
            }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
          >
            <Input
              aria-label={t('remote.password')}
              autoComplete="off"
              onChange={(event) => setPassword(event.target.value)}
              placeholder={state.hasPassword ? t('remote.passwordSet') : t('remote.passwordNew')}
              spellCheck={false}
              style={{ width: 240 }}
              value={password}
            />
            <Button icon={<Icon icon={Dices} />} onClick={() => setPassword(suggest())}>
              {t('remote.generate')}
            </Button>
            <Button disabled={!password} htmlType="submit" loading={busy} type="primary">
              {t('remote.save')}
            </Button>
          </form>
        </div>
        <div className={styles.row}>
          <div>
            <h3>{t('remote.enable')}</h3>
            <p className={styles.hint}>{t('remote.enableDesc')}</p>
          </div>
          <Switch
            aria-label={t('remote.enable')}
            checked={state.enabled}
            disabled={!state.hasPassword && !password}
            loading={busy}
            onChange={(enabled) => change({ enabled, ...(enabled && password ? { password } : {}) })}
          />
        </div>
        <div className={styles.row}>
          <div>
            <h3>{t('remote.port')}</h3>
            <p className={styles.hint}>{t('remote.portDesc')}</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <InputNumber
              aria-label={t('remote.port')}
              max={65_535}
              min={1024}
              onChange={(value) => setPort(value as number | null)}
              value={port === undefined ? state.port : port}
            />
            {port !== undefined && port !== null && port !== state.port && (
              <Button loading={busy} onClick={() => change({ port })}>
                {t('remote.save')}
              </Button>
            )}
          </div>
        </div>
      </div>

      {state.running && (
        <div className={styles.section}>
          {address ? (
            <>
              {state.addresses.length > 1 && (
                <Segmented
                  onChange={(value) => setPicked(String(value))}
                  options={state.addresses.map((entry) => ({
                    label:
                      entry.kind === 'tailscale'
                        ? t('remote.tailscale')
                        : `${t('remote.home')}${lanCount > 1 ? ` · ${entry.name}` : ''}`,
                    value: entry.url,
                  }))}
                  value={address.url}
                />
              )}
              <div className={styles.door}>
                {/* dark on white in both themes: some cameras do not read it the other way round */}
                <QRCode
                  bgColor="#fff"
                  color="#000"
                  size={208}
                  status={code ? 'active' : 'loading'}
                  value={`${address.url}/lobe-remote/login#${code}`}
                />
                <div className={styles.text}>
                  <p style={{ margin: 0 }}>{t('remote.scan')}</p>
                  <span className={styles.address}>{address.url}</span>
                  <Button
                    icon={<Icon icon={Copy} />}
                    onClick={async() => {
                      if (await copy(address.url)) toast.success(t('remote.copied'));
                    }}
                    size="small"
                  >
                    {t('remote.copy')}
                  </Button>
                  <p className={styles.hint}>
                    {t(address.kind === 'tailscale' ? 'remote.tailscaleHint' : 'remote.homeHint')}
                  </p>
                  {state.windows && <p className={styles.hint}>{t('remote.firewall')}</p>}
                </div>
              </div>
            </>
          ) : (
            <Alert message={t('remote.noAddress')} showIcon type="warning" />
          )}
        </div>
      )}

      {!hasTailscale && (
        <div className={styles.section}>
          <div className={styles.row}>
            <div>
              <h3>{t('remote.away')}</h3>
              <p className={styles.hint}>{t('remote.awayDesc')}</p>
            </div>
            <Button
              href="https://tailscale.com/download"
              icon={<Icon icon={ExternalLink} />}
              rel="noreferrer"
              target="_blank"
            >
              {t('remote.getTailscale')}
            </Button>
          </div>
        </div>
      )}

      {state.hasPassword && (
        <div className={styles.section}>
          <div className={styles.row}>
            <h3>{t('remote.devices')}</h3>
            {devices > 1 && (
              <Button danger onClick={() => remoteApi.forget().then(setState)} size="small">
                {t('remote.signOutAll')}
              </Button>
            )}
          </div>
          {devices === 0 && <p className={styles.hint}>{t('remote.noDevices')}</p>}
          {state.devices.map((device) => (
            <div className={styles.row} key={device.id}>
              <span>
                {device.device}{' '}
                <span className={styles.hint}>
                  · {device.address} · {new Date(device.seen * 1000).toLocaleString()}
                </span>
              </span>
              <Button onClick={() => remoteApi.forget(device.id).then(setState)} size="small">
                {t('remote.signOut')}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

export default Remote;
