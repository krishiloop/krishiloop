/**
 * The Android app (apps/android) shows these same pages from inside its APK and puts `KrishiLoopNative` on the page.
 * In a browser it is absent, and everything here says so.
 */
interface Native {
  version(): string;
  /** Hand the installed app to another phone with no internet (Quick Share, Bluetooth). */
  shareApp(): void;
  /** The phone's own share sheet (WhatsApp, SMS): a WebView has no navigator.share. */
  shareText(text: string): void;
  setDark(dark: boolean): void;
  /** One light tick (a tab changed, a photo was read). */
  haptic(): void;
}

export const native: Native | undefined = typeof window === 'undefined' ? undefined : (window as { KrishiLoopNative?: Native }).KrishiLoopNative;
export const inApp = !!native;

/** A light tick under the thumb: the Android app's own haptics, else the browser's vibration where it has one. */
export function haptic() {
  try {
    if (native) native.haptic();
    else navigator.vibrate?.(8);
  } catch {
    /* no haptics on this device */
  }
}
