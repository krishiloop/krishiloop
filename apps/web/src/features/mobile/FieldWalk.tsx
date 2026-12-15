import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, Check, CircleHelp, Loader2, RotateCcw, Send } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { fmtDate, fmtNum } from '../../lib/format';
import { FIELD_TO_MODEL_CROP, niceClass } from '../../lib/agritriage/gate';
import { decodeImage, loadRuntime, preprocess, readPhoto } from '../../lib/agritriage/runtime';
import { lesion, toRgb } from '../../lib/agritriage/xai';
import { haptic } from '../../lib/native';
import { publicBase } from '../../lib/qr';
import { send } from './share';
import { currentField } from '../farmer/farmerStore';
import { logLeaf } from '../farmer/photo/diary';
import { prepareJpeg } from '../farmer/photo/downscale';
import { saveWalk, useWalks, WALK_LEAVES, WALK_MIN, type Walk, type WalkLeaf } from './walk';

/**
 * Field walk (walk.ts): five leaves from different places, read by the same on-phone model as "Check a leaf", then a
 * COUNT of the answers. Every leaf also goes into the leaf diary. Nothing leaves the phone unless the farmer taps
 * "Send to my officer", and that sends words only (the count), never the photos.
 */
export default function FieldWalk() {
  const { t, lang } = useI18n();
  const last = useWalks()[0];
  const [leaves, setLeaves] = useState<WalkLeaf[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<Walk | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const n = (v: number) => fmtNum(v, lang);

  const finish = (list: WalkLeaf[]) => setDone(saveWalk(list, currentField()?.field_id ?? null));

  const add = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const prep = await prepareJpeg(file);
      const rt = await loadRuntime();
      const bmp = await decodeImage(prep.blob);
      const x = preprocess(bmp, rt.cfg);
      bmp.close();
      const f = currentField();
      const reading = await readPhoto(rt, x, f ? (FIELD_TO_MODEL_CROP[f.crop] ?? null) : null);
      const label = niceClass(rt.cfg.classes[reading.result.order[0]!]!);
      const rgb = toRgb(x, rt.cfg.input_size);
      logLeaf(rgb, rt.cfg.input_size, label, reading.result.outcome, f?.field_id ?? null, lesion(rgb, rt.cfg.input_size).severityPct);
      const thumb = URL.createObjectURL(prep.blob);
      urls.current.push(thumb);
      const next = [...leaves, { label, outcome: reading.result.outcome, thumb }];
      setLeaves(next);
      haptic();
      if (next.length >= WALK_LEAVES) finish(next);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const again = () => {
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = [];
    setLeaves([]);
    setDone(null);
  };

  const lines = (w: Walk) => [...w.counts.map((c) => `${t('m.walk.count', { k: n(c.n), n: n(w.n) })}: ${c.label}`), ...(w.unsure ? [`${t('m.walk.count', { k: n(w.unsure), n: n(w.n) })}: ${t('m.walk.unsure')}`] : [])];

  return (
    <section className="m-walk" aria-labelledby="m-walk-title" data-testid="m-walk">
      <h3 id="m-walk-title" className="m-walk-title">
        {t('m.walk.title')}
      </h3>
      <p className="m-walk-sub">{t('m.walk.sub')}</p>
      <ol className="m-walk-slots" aria-label={t('m.walk.slots')}>
        {Array.from({ length: WALK_LEAVES }, (_, i) => {
          const l = leaves[i];
          return (
            <li key={i} data-state={l ? (l.outcome === 'diagnose' ? 'sure' : 'unsure') : i === leaves.length && !done ? 'next' : 'empty'}>
              {l ? <img src={l.thumb} alt="" /> : <span aria-hidden>{n(i + 1)}</span>}
              {l && <span className="m-walk-mark">{l.outcome === 'diagnose' ? <Check size={13} strokeWidth={3} aria-hidden /> : <CircleHelp size={13} strokeWidth={2.6} aria-hidden />}</span>}
              <span className="sr-only-live">
                {t('m.walk.slot', { n: n(i + 1) })}: {l ? (l.outcome === 'diagnose' ? l.label : t('m.walk.unsure')) : t('m.walk.slotEmpty')}
              </span>
            </li>
          );
        })}
      </ol>

      {done ? (
        <div className="m-walk-result" role="status" data-testid="m-walk-result">
          <ul>
            {done.counts.map((c) => (
              <li key={c.label}>
                <b>{t('m.walk.count', { k: n(c.n), n: n(done.n) })}</b>
                <span lang="en">{c.label}</span>
              </li>
            ))}
            {done.unsure > 0 && (
              <li>
                <b>{t('m.walk.count', { k: n(done.unsure), n: n(done.n) })}</b>
                <span>{t('m.walk.unsure')}</span>
              </li>
            )}
          </ul>
          <p className="m-walk-note">{t('m.walk.note')}</p>
          <div className="m-walk-btns">
            <button type="button" className="btn btn-primary" onClick={() => void send(`${t('m.walk.share', { date: fmtDate(new Date(done.at), lang, 'short') })} ${lines(done).join('; ')}.`, publicBase(), t)} data-testid="m-walk-send">
              <Send size={17} aria-hidden />
              {t('m.walk.send')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={again} data-testid="m-walk-again">
              <RotateCcw size={17} aria-hidden />
              {t('m.walk.again')}
            </button>
          </div>
        </div>
      ) : (
        <div className="m-walk-btns">
          <input ref={input} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => void add(e)} tabIndex={-1} aria-hidden data-testid="m-walk-input" />
          <button type="button" className="btn btn-primary" onClick={() => input.current?.click()} disabled={busy} data-testid="m-walk-go">
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Camera size={18} aria-hidden />}
            {busy ? t('m.walk.reading') : t('m.walk.take', { n: n(leaves.length + 1), of: n(WALK_LEAVES) })}
          </button>
          {leaves.length >= WALK_MIN && !busy && (
            <button type="button" className="btn btn-secondary" onClick={() => finish(leaves)} data-testid="m-walk-finish">
              {t('m.walk.finish', { n: n(leaves.length) })}
            </button>
          )}
        </div>
      )}
      {failed && (
        <p className="m-walk-note" role="alert">
          {t('m.walk.failed')}
        </p>
      )}
      {!done && leaves.length === 0 && last && (
        <p className="m-walk-last" data-testid="m-walk-last">
          {t('m.walk.last', { when: fmtDate(new Date(last.at), lang, 'short') })} <span lang="en">{lines(last).join('; ')}</span>
        </p>
      )}
    </section>
  );
}
