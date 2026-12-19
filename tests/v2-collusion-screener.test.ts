import { describe, expect, it } from 'vitest';
import { screenTenderCollusionSignals } from '../src/v2-collusion-screener.js';

describe('dsh-tender-matrix v2 collusion anomaly screener', () => {
  it('detects shared document author metadata and constant proportional pricing ratios', () => {
    const res = screenTenderCollusionSignals([
      { bidderId: 'B1', authorMetadata: 'ZhangSan-PC', lineItemPrices: [100, 200, 500] },
      { bidderId: 'B2', authorMetadata: 'ZhangSan-PC', lineItemPrices: [105, 210, 525] },
      { bidderId: 'B3', authorMetadata: 'LiSi-PC', lineItemPrices: [98, 230, 480] },
    ]);
    expect(res.schema).toBe('DomainResult/v1');
    const codes = res.signals.map((s) => s.code);
    expect(codes).toContain('SHARED_AUTHOR_METADATA');
    expect(codes).toContain('CONSTANT_PRICE_RATIO');
  });
});
