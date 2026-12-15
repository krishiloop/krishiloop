import { useEffect, useState } from 'react';
import { Check, MessageSquareText, ShieldCheck } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { fmtNum } from '../../lib/format';
import { publicBase, verifyUrl } from '../../lib/qr';
import { receiptCode } from '../../lib/api/client';
import type { Action } from '../../lib/api/types';
import { haptic } from '../../lib/native';
import { Sheet } from '../../ui/Sheet';
import { currentField, useFarmer } from '../farmer/farmerStore';
import { buildSms, smsHref, smsInfo } from '../farmer/sms';
import { cropName, stageName, todayISO } from '../farmer/words';
import { FieldScene } from './FieldScene';
import { markDone, usePhoneChecks, useSaved } from './saved';

/** Rain from this many millimetres on is drawn as rain (a trace is not). */
const RAIN_MM = 1;

/**
 * The Home card's picture: this field, drawn at its growth stage with today's forecast, and (when the phone has checked
 * the receipt's signature itself) the "Checked on this phone" seal over its corner.
 */
export function HomeArt({ action }: { action: Action }) {
  const { t } = useI18n();
  const st = useFarmer();
  const checks = usePhoneChecks();
  const f = currentField(st);
  if (!f) return null;
  // today's line of the forecast the plan used; a saved plan from another week has no "today", so its first day stands in
  const days = st.snapshot?.forecast?.days ?? [];
  const day = days.find((d) => d.date === todayISO()) ?? days[0];
  const rain = (day?.precip_mm ?? 0) >= RAIN_MM;
  const ok = action.receipt_credential_id ? checks[action.receipt_credential_id]?.ok : undefined;
  return (
    <div className="m-hero-art">
      <FieldScene crop={f.crop} stage={f.stage} rain={rain} label={t(rain ? 'm.scene.rain' : 'm.scene.dry', { crop: cropName(f.crop, t), stage: stageName(f.stage, t) })} />
      {ok && (
        <p className="m-seal" data-testid="m-seal">
          <ShieldCheck size={15} aria-hidden />
          {t('m.seal')}
        </p>
      )}
    </div>
  );
}

/**
 * Under the decision: send it by SMS to a phone with no apps, and the farmer's own "I did this" for the field book.
 */
export function HomeActions({ action }: { action: Action }) {
  const { t } = useI18n();
  const id = action.receipt_credential_id;
  const done = useSaved().find((x) => x.id === id)?.done;
  const [sms, setSms] = useState(false);
  if (!id) return null;
  return (
    <div className="m-acts" data-testid="m-acts">
      <button type="button" className="m-act" onClick={() => setSms(true)} data-testid="m-sms-open">
        <MessageSquareText size={19} aria-hidden />
        {t('m.sms.open')}
      </button>
      <button
        type="button"
        className="m-act"
        aria-pressed={done === 'yes'}
        onClick={() => {
          markDone(id, 'yes');
          haptic();
        }}
        data-testid="m-done"
      >
        <Check size={19} aria-hidden />
        {t(done === 'yes' ? 'm.done.yes' : 'm.done.ask')}
      </button>
      <Sheet open={sms} onClose={() => setSms(false)} title={t('m.sms.title')} subtitle={t('m.sms.sub')} className="m-sms-sheet">
        <SmsBody action={action} id={id} />
      </Sheet>
    </div>
  );
}

function SmsBody({ action, id }: { action: Action; id: string }) {
  const { t, lang } = useI18n();
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void receiptCode(id)
      .catch(() => null)
      .then((c) => live && setCode(c));
    return () => {
      live = false;
    };
  }, [id]);
  const rule = action.receipt.rule_refs[0];
  const text = buildSms(t('fa.sms.template'), {
    decision: action.decision ? t(`ui.decision.${action.decision}`) : t(`ui.kind.${action.kind}`),
    rule: rule ? `${rule.rule_id} v${rule.version}` : '',
    code: code ?? '',
    url: code ? `${publicBase()}/v/${code}` : verifyUrl(id),
  });
  const info = smsInfo(text);
  return (
    <div className="grid gap-4 pb-2" data-testid="m-sms">
      <p lang={lang} className="m-sms-text" data-testid="m-sms-text">
        {text}
      </p>
      <p className="m-0 text-sm text-ink-2" data-testid="m-sms-count">
        {fmtNum(info.units, lang)} / {fmtNum(info.limit, lang)} · {t('fa.sms.parts', { n: fmtNum(info.segments, lang) })} · {info.unicode ? t('fa.sms.unicode') : t('fa.sms.gsm')}
      </p>
      <a className="btn btn-primary" href={smsHref(text)} data-testid="m-sms-send">
        <MessageSquareText size={18} aria-hidden />
        {t('m.sms.send')}
      </a>
      <p className="m-0 text-sm text-ink-2">{t('m.sms.note')}</p>
    </div>
  );
}
