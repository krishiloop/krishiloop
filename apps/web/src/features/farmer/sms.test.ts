import { describe, expect, it } from 'vitest';
import { buildSms, smsInfo } from './sms';

describe('the SMS preview counter', () => {
  it('counts plain English as GSM 7-bit: 160 per message, 153 per part', () => {
    expect(smsInfo('a'.repeat(160))).toEqual({ units: 160, unicode: false, limit: 160, segments: 1 });
    expect(smsInfo('a'.repeat(161)).segments).toBe(2);
    expect(smsInfo('a'.repeat(306)).segments).toBe(2);
    expect(smsInfo('a'.repeat(307)).segments).toBe(3);
  });

  it('counts the GSM extension characters twice', () => {
    expect(smsInfo('{x}').units).toBe(5);
    expect(smsInfo('€').units).toBe(2);
  });

  it('treats Bangla as Unicode: 70 per message, 67 per part', () => {
    const bn = 'এখন স্প্রে দরকার নেই';
    const i = smsInfo(bn);
    expect(i.unicode).toBe(true);
    expect(i.limit).toBe(70);
    expect(i.units).toBe(bn.length);
    expect(smsInfo('ক'.repeat(71)).segments).toBe(2);
    expect(smsInfo('ক'.repeat(134)).segments).toBe(2);
    expect(smsInfo('ক'.repeat(135)).segments).toBe(3);
  });

  it('builds the text from the receipt: decision, rule, short code, link', () => {
    const text = buildSms('KrishiLoop: {decision}. Rule {rule}. Check receipt {code}: {url}', {
      decision: 'No spray needed',
      rule: 'R-BDR-002 v1',
      code: '7KQ2-MX4P', // the server's short code (services/reach), never made up in the browser
      url: 'https://example.org/v/7KQ2-MX4P',
    });
    expect(text).toBe('KrishiLoop: No spray needed. Rule R-BDR-002 v1. Check receipt 7KQ2-MX4P: https://example.org/v/7KQ2-MX4P');
    expect(smsInfo(text)).toMatchObject({ unicode: false, segments: 1 });
  });
});

describe('the link that opens the phone\'s SMS app', () => {
  it('carries the whole text, Bangla included', async () => {
    const { smsHref } = await import('./sms');
    expect(smsHref('KrishiLoop: No spray needed. Check: https://x.y/v/7KQ2')).toBe('sms:?body=KrishiLoop%3A%20No%20spray%20needed.%20Check%3A%20https%3A%2F%2Fx.y%2Fv%2F7KQ2');
    expect(decodeURIComponent(smsHref('স্প্রে লাগবে না').slice('sms:?body='.length))).toBe('স্প্রে লাগবে না');
  });
});
