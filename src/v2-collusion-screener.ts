export interface BidderSubmission {
  bidderId: string;
  authorMetadata?: string;
  lineItemPrices: number[];
}

export interface CollusionSignal {
  code: 'SHARED_AUTHOR_METADATA' | 'CONSTANT_PRICE_RATIO';
  bidders: [string, string];
  detail: string;
}

/**
 * Deterministic pre-screening for bid-rigging / collusion audit clues:
 * 1. Distinct bidders sharing identical document author metadata.
 * 2. Constant proportional pricing ratios across >=3 line items (within 0.1% tolerance).
 */
export function screenTenderCollusionSignals(bids: readonly BidderSubmission[]): {
  schema: 'DomainResult/v1';
  signals: CollusionSignal[];
} {
  const signals: CollusionSignal[] = [];

  for (let i = 0; i < bids.length; i += 1) {
    for (let j = i + 1; j < bids.length; j += 1) {
      const a = bids[i];
      const b = bids[j];
      if (a === undefined || b === undefined) continue;

      if (a.authorMetadata && b.authorMetadata && a.authorMetadata.trim() === b.authorMetadata.trim()) {
        signals.push({
          code: 'SHARED_AUTHOR_METADATA',
          bidders: [a.bidderId, b.bidderId],
          detail: `Shared document author metadata: "${a.authorMetadata.trim()}"`,
        });
      }

      if (a.lineItemPrices.length >= 3 && a.lineItemPrices.length === b.lineItemPrices.length) {
        const ratios: number[] = [];
        let valid = true;
        for (let k = 0; k < a.lineItemPrices.length; k += 1) {
          const priceA = a.lineItemPrices[k];
          const priceB = b.lineItemPrices[k];
          if (priceA === undefined || priceB === undefined || priceA <= 0 || priceB <= 0) {
            valid = false;
            break;
          }
          ratios.push(priceB / priceA);
        }
        if (valid && ratios.length >= 3) {
          const base = ratios[0];
          if (base === undefined || base <= 0) continue;
          const allConstant = ratios.every((r) => Math.abs(r - base) / base <= 0.001);
          if (allConstant) {
            signals.push({
              code: 'CONSTANT_PRICE_RATIO',
              bidders: [a.bidderId, b.bidderId],
              detail: `Constant price ratio ${base.toFixed(4)} across ${ratios.length} items`,
            });
          }
        }
      }
    }
  }

  return { schema: 'DomainResult/v1', signals };
}
