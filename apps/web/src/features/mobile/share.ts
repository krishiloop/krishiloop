import { native } from '../../lib/native';
import { toast } from '../../ui/Toast';
import type { useI18n } from '../../lib/i18n';

/** Send words and a link: the Android app's share sheet, the browser's, or the clipboard. */
export async function send(text: string, url: string, t: ReturnType<typeof useI18n>['t']) {
  if (native) return native.shareText(`${text} ${url}`);
  const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ title: 'KrishiLoop', text, url });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast(t('m.qr.copied'));
  } catch {
    toast(t('m.qr.copyFail'), { tone: 'info' });
  }
}
