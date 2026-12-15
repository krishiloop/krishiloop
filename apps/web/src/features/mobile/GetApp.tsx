import { Download, Send, WifiOff } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import '../../lib/i18n/strings.mobile';
import { cx } from '../../lib/cx';
import { native } from '../../lib/native';
import { apk, apkMb, APK_URL } from './apk';
import './get-app.css';

/**
 * The Android app, two ways:
 *  - in a browser: "Download for Android", with its real size and version (src/data/apk.json, written by the build);
 *  - inside the Android app: "Pass it on". The phone sends its own copy of the app to the next phone over Quick Share
 *    or Bluetooth, so a village with no internet can still get it.
 */
export function GetApp({ className, compact }: { className?: string; compact?: boolean }) {
  const { t, lang } = useI18n();
  if (native) {
    return (
      <section className={cx('getapp', className)} data-testid="pass-app">
        <div className="min-w-0">
          <h3 className="getapp-title">{t('m.pass.title')}</h3>
          <p className="getapp-sub">{t('m.pass.sub')}</p>
        </div>
        <button type="button" className="btn btn-primary getapp-go" onClick={() => native!.shareApp()} data-testid="pass-app-go">
          <Send size={18} aria-hidden />
          {t('m.pass.go')}
        </button>
        <p className="getapp-meta mono">{t('m.get.version', { v: native.version() })}</p>
      </section>
    );
  }
  return (
    <section className={cx('getapp', compact && 'getapp-compact', className)} data-testid="get-app">
      {!compact && (
        <div className="min-w-0">
          <h3 className="getapp-title">{t('m.get.title')}</h3>
          <p className="getapp-sub">
            <WifiOff size={15} aria-hidden className="mr-1.5 inline align-[-2px]" />
            {t('m.get.sub')}
          </p>
        </div>
      )}
      <a className="btn btn-primary getapp-go" href={APK_URL} download="KrishiLoop.apk" data-testid="get-app-download">
        <Download size={18} aria-hidden />
        {t('m.get.go')}
      </a>
      <p className="getapp-meta mono" data-testid="get-app-meta">
        {t('m.get.meta', { mb: apkMb(lang), v: apk.version, android: apk.minAndroid })}
      </p>
      {!compact && (
        <details className="getapp-how">
          <summary>{t('m.get.how')}</summary>
          <ol>
            <li>{t('m.get.how1')}</li>
            <li>{t('m.get.how2')}</li>
            <li>{t('m.get.how3')}</li>
          </ol>
          <p className="mono getapp-sha" data-testid="get-app-sha">
            SHA-256 {apk.sha256}
          </p>
        </details>
      )}
    </section>
  );
}
