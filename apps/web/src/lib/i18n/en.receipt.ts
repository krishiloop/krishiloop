/**
 * English copy for the /receipt walk-through (builder Pg, v5): how a receipt works, step by step, in plain words.
 * Spread into en.ts; bn.receipt.ts must carry every key (i18n.test.ts).
 */
const receipt = {
  'rw.eyebrow': 'Step by step',
  'rw.title': 'How one receipt is made, step by step.',
  'rw.lead': 'Five steps, shown on one real receipt. Tap a step to see it.',
  'rw.stepsLabel': 'The five steps',
  'rw.stepOf': '{n} of {total}',
  'rw.back': 'Back one step',
  'rw.next': 'Next',
  'rw.play': 'Play',
  'rw.pause': 'Pause',
  'rw.data.name': 'Field data',
  'rw.data.title': 'It starts with your field.',
  'rw.data.body': 'We use the weather and the details of your crop. Nothing is guessed.',
  'rw.data.field': 'Field',
  'rw.data.source': 'Open-Meteo.',
  'rw.rule.name': 'The rule',
  'rw.rule.title': 'A written rule decides the advice.',
  'rw.rule.body': 'The advice comes from a rule written by experts. No AI writes it.',
  'rw.rule.from': 'Bangladesh Rice Research Institute.',
  'rw.sign.name': 'Signed receipt',
  'rw.sign.title': 'The advice gets a receipt.',
  'rw.sign.body': 'KrishiLoop signs the receipt. If anyone changes even one letter, the signature no longer matches.',
  'rw.sign.paper': 'Advice receipt',
  'rw.sign.rule': 'Rule',
  'rw.sign.week': 'Week',
  'rw.check.name': 'Anyone can check',
  'rw.check.title': 'Anyone can check it.',
  'rw.check.body': 'Scan the QR code. Your browser checks the receipt. You do not need an account.',
  'rw.check.line': 'It is real, and nothing was changed.',
  'rw.check.try': 'Check this receipt now',
  'rw.recall.name': 'Recall',
  'rw.recall.title': 'A wrong rule is taken back.',
  'rw.recall.body': 'An officer takes the rule back. Every receipt that used it then says Recalled.',
  'rw.recall.line': 'Every receipt that used this rule: Recalled.',
  'rw.recall.try': 'Try a recall on the officer desk',
} as const satisfies Record<string, string>;

export default receipt;
