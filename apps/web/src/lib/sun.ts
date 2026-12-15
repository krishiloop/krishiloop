import { createStore } from './store';
import { readStore, writeStore } from './storage';
import { native } from './native';
import { themeStore } from './theme';

/**
 * Sun mode: the phone app in a field at noon. Pale greys and soft tints vanish in direct sun, so this is black ink on
 * white, solid edges, no tints, and larger words (styles: features/mobile/mobile-sun.css).
 *
 * "Auto" follows the phone's light sensor in the Android app (apps/android sends `kl:lux` events). A browser has no
 * such sensor, so there "auto" stays off and the switch is by hand.
 */
export type SunPref = 'auto' | 'on' | 'off';

// shortcut: thresholds from published daylight figures (shade about 10,000 lux and up, rooms under 1,000), not
// calibrated on real phones, and some light sensors stop at 10,000. Tune on real hardware before a wide release.
export const SUN_ON_LUX = 8000;
export const SUN_OFF_LUX = 1500;

/** Pure (tested): on in bright light, off in room light, and no change in between (so it never flickers at the edge). */
export const nextSun = (on: boolean, lux: number) => (lux >= SUN_ON_LUX ? true : lux <= SUN_OFF_LUX ? false : on);

const KEY = 'kl.sun';
const stored = typeof window === 'undefined' ? null : readStore(KEY);
export const sunPref = createStore<SunPref>(stored === 'on' || stored === 'off' ? stored : 'auto');
/** What the sensor last said ("auto" only). */
let bright = false;
export const sunOn = createStore(sunPref.get() === 'on');

function apply() {
  const p = sunPref.get();
  const on = p === 'on' || (p === 'auto' && bright);
  sunOn.set(on);
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('sun', on);
  // sun mode is always the light sheet; leaving it gives the chosen theme back
  root.dataset.theme = on ? 'light' : themeStore.get();
  native?.setDark(!on && themeStore.get() === 'dark');
}

export function setSunPref(p: SunPref) {
  writeStore(KEY, p);
  sunPref.set(p);
  apply();
}
export const useSunPref = () => sunPref.use();
export const useSun = () => sunOn.use();

/** Start following the light (the phone app calls this once). Returns the stop function. */
export function startSun(): () => void {
  const onLux = (e: Event) => {
    const lux = (e as CustomEvent<number>).detail;
    if (typeof lux !== 'number') return;
    const next = nextSun(bright, lux);
    if (next === bright) return;
    bright = next;
    apply();
  };
  window.addEventListener('kl:lux', onLux);
  const un = themeStore.subscribe(apply);
  apply();
  return () => {
    window.removeEventListener('kl:lux', onLux);
    un();
    document.documentElement.classList.remove('sun');
    document.documentElement.dataset.theme = themeStore.get();
  };
}
