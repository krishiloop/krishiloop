import { setLang, useI18n } from '../../lib/i18n';
import { fmtDate } from '../../lib/format';
import { useApiState } from '../../lib/api/client';
import { LoopMark } from '../../ui/kit/LoopMark';
import { DataMark } from '../../ui/DataMark';
import { RECORDED_AT } from '../../data/recorded';
import { currentField, useFarmer } from '../farmer/farmerStore';
import { cropName, countryName, stageName } from '../farmer/words';
import { OfficerButton } from '../offices/OfficerButton';

/**
 * The app bar, under the notch (redesigned 14 Dec: paper and ink, no coloured block). A quiet top line: the loop mark,
 * this week's dates and the language switch. Under it the crop as a large title with its growth stage, then the
 * country, "Sample farm" and where the answers come from (Saved, when the server is not connected), with the nearest
 * Krishi officer one tap away. A hairline appears under the bar once the page has scrolled (MobileApp sets data-scrolled).
 */
export function MHeader() {
  const { t, lang } = useI18n();
  const st = useFarmer();
  const api = useApiState();
  const field = currentField(st);
  const plan = st.plan;
  const recorded = st.planSource === 'sample' || api.forced || api.mode === 'sample';

  return (
    <header className="m-head" data-testid="m-head">
      <div className="m-head-top">
        <span className="m-logo" aria-hidden>
          <LoopMark size={22} />
        </span>
        <div className="m-head-meta">
          {plan && <span data-testid="m-week">{t('m.head.week', { from: fmtDate(plan.valid_from, lang), to: fmtDate(plan.valid_to, lang) })}</span>}
        </div>
        <div role="group" aria-label={t('ui.lang.label')} className="m-lang">
          {(['bn', 'en'] as const).map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => void setLang(l)} data-testid={`m-lang-${l}`}>
              {l === 'en' ? 'EN' : 'বাংলা'}
            </button>
          ))}
        </div>
      </div>
      <div className="m-head-main">
        <div className="min-w-0 flex-1" aria-live="polite">
          {field ? (
            <>
              <p className="m-farm" data-testid="m-farm">
                {cropName(field.crop, t)} <span className="m-farm-dot">·</span> <span className="m-farm-stage">{stageName(field.stage, t)}</span>
              </p>
              <p className="m-farm-sub">
                <span>
                  {countryName(field.country, lang)} · <span className="m-sample">{t('m.head.sample')}</span>
                </span>
                {recorded && <DataMark kind="recorded" date={RECORDED_AT} />}
              </p>
            </>
          ) : (
            <p className="m-farm-sub">{t('m.head.loading')}</p>
          )}
        </div>
        {/* the nearest Krishi officer, one tap away on every screen (owner, 20 Nov) */}
        <OfficerButton />
      </div>
    </header>
  );
}
