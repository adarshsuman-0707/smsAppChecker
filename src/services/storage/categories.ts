/** Local, rule-based message grouping for the inbox filter. Heuristic, labelled as such in the UI. */
export type InboxCategory = 'all' | 'otp' | 'banking' | 'promotions' | 'spam' | 'suspicious' | 'favourites';

import type { ScanRecord } from './scanStore';

const OTP = /\b(otp|one[\s-]?time\s*password|verification\s*code|ओटीपी)\b/i;
const BANK = /\b(a\/c|account|debited|credited|upi|bank|sbi|hdfc|icici|axis|txn|transaction|₹|rs\.?\s*\d)/i;
const PROMO = /\b(offer|sale|discount|cashback|% off|coupon|deal)\b/i;

export function matchesCategory(r: ScanRecord, c: InboxCategory): boolean {
  switch (c) {
    case 'all': return true;
    case 'spam': return r.prediction === 'spam';
    case 'suspicious': return r.prediction === 'suspicious';
    case 'favourites': return r.favourite;
    case 'otp': return OTP.test(r.body);
    case 'banking': return BANK.test(r.body);
    case 'promotions': return PROMO.test(r.body);
  }
}
