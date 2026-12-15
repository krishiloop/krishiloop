import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useI18n, type Key } from '../../lib/i18n';
import { useMotionReduced } from '../../lib/motionPref';
import { cx } from '../../lib/cx';
import { LiquidLink } from '../../ui/kit/LiquidButton';
import { OpenOnPhone } from '../mobile/OpenOnPhone';
import { GetApp } from '../mobile/GetApp';
import { FarmerCameo } from '../../ui/farmer/FarmerCameo';

/** One hard day in the field, in six moments. Each has its own real screen (public/art/app/android-<n>.webp, taken on an Android phone). */
const MOMENTS = 6;
const STEP_MS = 4500;

/**
 * The Android app (14 Dec; it was "Use it on your phone", builders Ho and Mo): download the APK, which runs with no
 * internet, or scan the QR to open the same app in the phone's browser.
 *
 * The story (15 Dec; the owner: the coloured list "looks AI slop", and there was "no story or idea"): the app is built
 * for the worst day in the field. Six moments of that day are set as plain lines of type on a ruled page (what goes
 * wrong, then what the app does), with no icons and no coloured tiles. In the middle a phone shows each moment's real
 * screen. While the band is on screen the day walks through itself every few seconds until someone chooses a line
 * (motion that explains: each line gets its proof). Paused by hover, focus, "Pause motion", reduced motion and lite
 * mode. The farmer with the phone and the tilting QR card are kept as they were.
 */
export function PhoneBand() {
  const { t } = useI18n();
  const still = useMotionReduced();
  const [on, setOn] = useState(0);
  const [held, setHeld] = useState(false);
  const [auto, setAuto] = useState(true); // a choice made by hand ends the walk-through for good
  // the walk-through runs only while the band is on screen: nothing ticks (or spends battery) out of sight
  const band = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = band.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const run = auto && seen && !still && !held;

  useEffect(() => {
    if (!run) return;
    const id = window.setInterval(() => setOn((i) => (i + 1) % MOMENTS), STEP_MS);
    return () => window.clearInterval(id);
  }, [run]);

  return (
    <section ref={band} id="get-app" className="sheet-band mesh mesh-hyacinth botanic-bg botanic-bg--flower section" aria-labelledby="phone-title" data-testid="phone-band">
      <div className="wrap ph-grid">
        <div>
          <FarmerCameo mood="phone" />
          <p className="eyebrow" data-reveal style={{ '--i': 0 } as CSSProperties}>
            {t('home.app.eyebrow')}
          </p>
          <h2 id="phone-title" className="t-title m-0 mt-3 max-w-[16ch]" data-reveal style={{ '--i': 1 } as CSSProperties}>
            {t('home.app.title')}
          </h2>
          <p className="ph-lead" data-reveal style={{ '--i': 2 } as CSSProperties}>
            {t('home.app.lead')}
          </p>
          <div className="ph-get" data-reveal style={{ '--i': 3 } as CSSProperties}>
            <GetApp />
            <LiquidLink to="/m" tone="glass" arrow className="kg-outline">
              {t('home.phone.open')}
            </LiquidLink>
          </div>
        </div>

        <figure className="ph-phone" data-reveal style={{ '--i': 2 } as CSSProperties}>
          <div className="ph-phone-frame" role="img" aria-label={`${t('home.app.shot')}: ${t(`home.app.f${on + 1}` as Key)}`}>
            {Array.from({ length: MOMENTS }, (_, i) => (
              <img key={i} src={`/art/app/android-${i + 1}.webp`} alt="" width={540} height={1200} loading="lazy" decoding="async" className={cx(i === on && 'is-on')} />
            ))}
          </div>
          <figcaption className="chip">{t('home.app.shotNote')}</figcaption>
        </figure>

        <div className="ph-side">
          <ol
            className="ph-new"
            data-testid="app-new"
            data-run={run || undefined}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
            style={{ '--step': `${STEP_MS}ms` } as CSSProperties}
          >
            {Array.from({ length: MOMENTS }, (_, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={i === on}
                  onClick={() => {
                    setAuto(false);
                    setOn(i);
                  }}
                  data-testid={`app-new-${i + 1}`}
                >
                  <span className="ph-new-when">{t(`home.app.w${i + 1}` as Key)}</span>
                  <b>{t(`home.app.f${i + 1}` as Key)}</b>
                  <span className="ph-new-sub">{t(`home.app.f${i + 1}s` as Key)}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="ph-card" data-reveal style={{ '--i': 2 } as CSSProperties}>
            <div data-tilt="4">
              <OpenOnPhone compact />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
