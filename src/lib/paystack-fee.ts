/**
 * What an enrolment costs: the price, plus 7.5% VAT, plus Paystack's Nigerian local fee passed on
 * to the learner (1.5% + ₦100, the ₦100 waived under ₦2,500, capped at ₦2,000), worked out on the
 * VAT-inclusive amount so SkillsAir still receives price + VAT in full.
 *
 * Display only: the backend (src/lib/charges.ts and billing.ts in skillsair-backend) decides what
 * is actually charged, and the offer it returns already carries the exact breakdown, which this
 * site shows whenever it has it. This copy is used for the plans list. Keep the two in sync (the
 * arithmetic is exact, in kobo, so the same price always gives the same total in both).
 *
 * The ₦2,000 legacy scholarship (learners who joined before the year-end cohort) carries no VAT.
 *
 * VAT is OFF unless NEXT_PUBLIC_VAT_RATE is set at build time (e.g. 0.075), matching VAT_RATE on the
 * backend. Set both together.
 */
const PERCENT = 0.015;
const FLAT = 100;
const FLAT_FROM = 2500;
const CAP = 2000;
export const NIGERIAN_VAT_RATE = 0.075;

function vatRateFromEnv(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === "") return 0;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 && value <= 0.5 ? value : 0;
}

/** The VAT rate this site shows: 0 (off) unless NEXT_PUBLIC_VAT_RATE is set. */
export const VAT_RATE = vatRateFromEnv(process.env.NEXT_PUBLIC_VAT_RATE);
/** Whether VAT is charged at all right now. */
export const VAT_ON = VAT_RATE > 0;

export interface Breakdown {
  price: number;
  vat: number;
  vatRate: number;
  fee: number;
  total: number;
}

const toKobo = (naira: number) => Math.round(naira * 100);

/** The fee to add to `price` (which may carry kobo) so the merchant still receives `price`. Exact integer maths. */
export function paystackFee(price: number): number {
  if (!(price > 0)) return 0;
  const priceKobo = toKobo(price);
  const keepBasisPoints = Math.round((1 - PERCENT) * 10_000);
  const grossNaira = (flatNaira: number) => Math.ceil(((priceKobo + flatNaira * 100) * 100) / keepBasisPoints);
  let totalNaira = grossNaira(0);
  if (totalNaira >= FLAT_FROM) totalNaira = grossNaira(FLAT);
  return Math.min((totalNaira * 100 - priceKobo) / 100, CAP);
}

export function withPaystackFee(price: number): number {
  return price + paystackFee(price);
}

/** Price + VAT (when it applies) + Paystack fee. */
export function chargeFor(price: number, options: { vat: boolean; rate?: number }): Breakdown {
  if (!(price > 0)) return { price: 0, vat: 0, vatRate: 0, fee: 0, total: 0 };
  const rate = options.vat ? options.rate ?? VAT_RATE : 0;
  const vat = rate > 0 ? Math.round(toKobo(price) * rate) / 100 : 0;
  const netKobo = toKobo(price) + toKobo(vat);
  const feeKobo = toKobo(paystackFee(netKobo / 100));
  return { price, vat, vatRate: rate, fee: feeKobo / 100, total: (netKobo + feeKobo) / 100 };
}

/** "₦187.50" when there are kobo, "₦225" when there are not. */
export function nairaExact(amount: number): string {
  const whole = Number.isInteger(amount);
  return `₦${amount.toLocaleString("en-NG", whole ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
