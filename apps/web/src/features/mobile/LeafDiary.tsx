import { TrendingDown, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { fmtDate, fmtNum } from '../../lib/format';
import { cx } from '../../lib/cx';
import { useFarmer } from '../farmer/farmerStore';
import { trend, useDiary } from '../farmer/photo/diary';

const OUT_CHIP = { diagnose: 'chip-go', shortlist: 'chip-wait', refer: 'chip-stop' } as const;
// the diary's own words: the leaf screen's dictionary loads with its lazy chunk, which may be after the diary is drawn
const OUT_KEY = { diagnose: 'm.diary.out.diagnose', shortlist: 'm.diary.out.shortlist', refer: 'm.diary.out.refer' } as const;

/**
 * Leaf diary, under the leaf check: each check of this field with its small picture, newest first, and one line that
 * compares today with the last earlier day. The spot share is a colour estimate (said on screen), so "more spots" only
 * ever says: show your officer.
 */
export function LeafDiary() {
  const { t, lang } = useI18n();
  const fieldId = useFarmer().fieldId;
  const all = useDiary();
  const mine = all.filter((e) => e.fieldId === fieldId);
  if (!mine.length) return null;
  const tr = trend(all, fieldId);
  const pct = (p: number) => `${fmtNum(Math.round(p), lang)}%`;

  return (
    <section className="grid gap-3" aria-labelledby="m-diary-title" data-testid="m-diary">
      <div>
        <h3 id="m-diary-title" className="t-head">
          {t('m.diary.title')}
        </h3>
        <p className="mt-1 text-sm text-ink-2">{t('m.diary.sub')}</p>
      </div>
      {tr && (
        <p className={cx('m-diary-trend', tr.dir === 'worse' && 'is-worse')} role="status" data-testid="m-diary-trend" data-dir={tr.dir}>
          {tr.dir === 'better' ? <TrendingDown size={18} aria-hidden className="flex-none" /> : <TrendingUp size={18} aria-hidden className="flex-none" />}
          <span>
            {t(`m.diary.${tr.dir}`, { from: pct(tr.from.spotPct!), to: pct(tr.to.spotPct!), date: fmtDate(new Date(tr.from.at), lang, 'short') })}{' '}
            {tr.dir === 'worse' && (
              <Link to="/krishi-officer" className="font-semibold underline">
                {t('m.diary.officer')}
              </Link>
            )}
          </span>
        </p>
      )}
      <ul className="m-0 grid list-none gap-2 p-0">
        {mine.map((e) => (
          <li key={e.at} className="surface m-diary-row">
            <img src={e.thumb} alt="" width={56} height={56} className="m-diary-thumb" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-snug" lang="en">
                {e.label}
              </span>
              <span className="mt-0.5 block text-[0.8rem] text-ink-3">
                {fmtDate(new Date(e.at), lang, 'short')}, {fmtDate(new Date(e.at), lang, 'time')}
                {e.spotPct != null && <> · {t('m.diary.spots', { pct: pct(e.spotPct) })}</>}
              </span>
            </span>
            <span className={cx('chip flex-none', OUT_CHIP[e.outcome])}>{t(OUT_KEY[e.outcome])}</span>
          </li>
        ))}
      </ul>
      <p className="m-0 text-xs text-ink-3">{t('m.diary.note')}</p>
    </section>
  );
}
