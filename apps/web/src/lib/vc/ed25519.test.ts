import { describe, expect, it } from 'vitest';
import { verifyEd25519 } from './ed25519';

const hex = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (b) => parseInt(b, 16));

// RFC 8032 §7.1: public key, message, signature
const VECTORS = [
  ['d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a', '', 'e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b'],
  ['3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c', '72', '92a009a9f0d4cab8720e820b5f642540a2b27b5416503f8fb3762223ebdb69da085ac1e43e15996e458f3613d0f11d8c387b2eaeb4302aeeb00d291612bb0c00'],
  ['fc51cd8e6218a1a38da47ed00230f0580816ed13ba3303ac5deb911548908025', 'af82', '6291d657deec24024827e69c3abe01a30ce548a284743a445e3680d7db5ac3ac18ff9b538d16f290ae67f760984dc6594a7c15e9716ed28dc027beceea1ec40a'],
] as const;

describe('Ed25519 verification in plain code (for engines without it)', () => {
  it.each(VECTORS)('accepts the RFC 8032 vector for key %s', async (key, msg, sig) => {
    expect(await verifyEd25519(hex(key), hex(sig), hex(msg))).toBe(true);
  });

  it('refuses a changed message, a changed signature, a wrong key and malformed input', async () => {
    const [key, msg, sig] = VECTORS[1];
    expect(await verifyEd25519(hex(key), hex(sig), hex('73'))).toBe(false);
    const bad = hex(sig);
    bad[5]! ^= 1;
    expect(await verifyEd25519(hex(key), bad, hex(msg))).toBe(false);
    expect(await verifyEd25519(hex(VECTORS[0][0]), hex(sig), hex(msg))).toBe(false);
    expect(await verifyEd25519(hex(key), hex(sig).subarray(0, 63), hex(msg))).toBe(false);
    // S must be below the group order (a signature with S + L would otherwise also pass)
    const high = hex(sig);
    high.set(new Uint8Array(32).fill(0xff), 32);
    expect(await verifyEd25519(hex(key), high, hex(msg))).toBe(false);
  });

  it('agrees with WebCrypto on fresh keys and messages', async () => {
    for (let i = 0; i < 6; i++) {
      const pair = (await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])) as CryptoKeyPair;
      const pub = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
      const msg = crypto.getRandomValues(new Uint8Array(1 + i * 37));
      const sig = new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, pair.privateKey, msg));
      expect(await verifyEd25519(pub, sig, msg)).toBe(true);
      msg[0]! ^= 0xff;
      expect(await verifyEd25519(pub, sig, msg)).toBe(false);
    }
  });
});
