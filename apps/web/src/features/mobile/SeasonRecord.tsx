import { useMemo } from 'react';
import { Share2 } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { fmtNum } from '../../lib/format';
import { publicBase } from '../../lib/qr';
import { useHeld } from '../farmer/receipts';
import { useDiary } from '../farmer/photo/diary';
import { useWalks } from './walk';
import { season, useSaved } from './saved';
import { send } from './share';

/**
 * My field book: a record a farmer can show to a programme (an NGO, a lender, a buyer) as proof of careful input use,
 * laid out as a ledger page. Only counts of what is on this phone: advice receipts, the ones that said "No spray
 * needed", what the farmer marked "I did this" (their own word, and labelled so), leaf checks, field walks, and receipts
 * withdrawn since. No money, no yield and no carbon figure is claimed: every line of advice behind a count is a receipt
 * anyone can check.
 */
export function SeasonRecord() {
  const { t, lang } = useI18n();
  const saved = useSaved();
  const { status } = useHeld();
  const leaf = useDiary().length;
  const walked = useWalks().length;
  const s = useMemo(() => season(saved, status), [saved, status]);
  const n = (v: number) => fmtNum(v, lang);

  return (
    <section className="m-season" aria-labelledby="m-season-title" data-testid="m-season">
      <h3 id="m-season-title" className="m-season-title">
        {t('m.season.title')}
      </h3>
      <dl className="m-season-grid">
        <div>
          <dd data-testid="m-season-total">{n(s.total)}</dd>
          <dt>{t('m.season.total')}</dt>
        </div>
        <div>
          <dd data-testid="m-season-nospray">{n(s.noSpray)}</dd>
          <dt>{t('m.season.noSpray')}</dt>
        </div>
        <div>
          <dd data-testid="m-season-done">{n(s.done)}</dd>
          <dt>{t('m.season.done')}</dt>
        </div>
        <div>
          <dd data-testid="m-season-leaf">{n(leaf)}</dd>
          <dt>{t('m.season.leaf')}</dt>
        </div>
        <div>
          <dd data-testid="m-season-walks">{n(walked)}</dd>
          <dt>{t('m.season.walks')}</dt>
        </div>
        <div>
          <dd data-testid="m-season-withdrawn">{n(s.withdrawn)}</dd>
          <dt>{t('m.season.withdrawn')}</dt>
        </div>
      </dl>
      <p className="m-season-note">{t('m.season.note')}</p>
      <button
        type="button"
        className="btn btn-secondary btn-sm justify-self-start"
        onClick={() => void send(t('m.season.share', { total: n(s.total), noSpray: n(s.noSpray), done: n(s.done), leaf: n(leaf) }), `${publicBase()}/verify`, t)}
        data-testid="m-season-share"
      >
        <Share2 size={16} aria-hidden />
        {t('m.season.shareBtn')}
      </button>
    </section>
  );
}
