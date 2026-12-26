/** Price + VAT + Paystack fee = what the learner pays, as worked out by the backend. */
export interface PriceBreakdown {
  price: number;
  vat: number;
  vatRate: number;
  fee: number;
  total: number;
}

/** Whether a coupon code applied to this offer, and if not, why. */
export interface OfferCoupon {
  code: string;
  applied: boolean;
  message: string | null;
  /** Places left right now, when the code is valid. */
  remaining: number | null;
  endsAt: string | null;
}

/** When a learner can start: "now", or a dated cohort start such as "2027-02". */
export interface StartOption {
  id: string;
  label: string;
  startsAt: string | null;
}

/** The personal offer returned by the backend `GET /api/offers/:courseSlug`. */
export interface Offer {
  courseId: number;
  slug: string;
  programme: string;
  school: string;
  schoolSlug: string;
  price: number;
  standardPrice: number;
  standardMonthlyPrice: number | null;
  effectivePrice: number;
  /** "monthly" while the scholarship is open and its plan is set up; otherwise "once". */
  billing: "monthly" | "once";
  scholarshipPlanId: number | null;
  /** A returning learner renewing at the price they enrolled at (their own earlier plan). */
  renewal?: boolean;
  /** Which scholarship price this is: "legacy" ₦2,000 (a locked rate), "current" the fee the owner set (₦2,500 to start), or a "coupon" price. */
  tier?: "legacy" | "current" | "coupon" | null;
  /** What they pay each month on the scholarship plan, with VAT and the Paystack fee shown separately. */
  monthlyCharge?: PriceBreakdown | null;
  /** The standard one-off fee with VAT and the Paystack fee. */
  standardCharge?: PriceBreakdown;
  standardMonthlyCharge?: PriceBreakdown | null;
  coupon?: OfferCoupon | null;
  startOptions?: StartOption[];
  standardPlanId: number | null;
  windowOpen: boolean;
  /** The owner's coupon master switch. When not true, no coupon box is shown. */
  couponsEnabled?: boolean;
  closesAt: string | null;
  /**
   * The learner keeps the monthly rate they joined on (₦2,000 for anyone who joined before the
   * year-end cohort) whether or not a window is open: restarting a programme
   * they started on the scholarship (no deadline), or a new programme within 3 days of
   * finishing one ("next_programme", until priceLockEndsAt). Optional until the backend sends it.
   */
  priceLocked?: boolean;
  priceLockReason?: "restart" | "next_programme" | null;
  priceLockEndsAt?: string | null;
  cohortLabel: string;
  durationMonths: number;
  weeklyHours: number;
  requirements: string[];
  objectives: string[];
  phoneFriendly: boolean;
  phoneFriendlyAlternatives: Array<{ title: string; slug: string }>;
  certificatePrice: number;
  laptopsPerCohort: number;
  firstName: string;
  applicantDevice: "laptop" | "phone_only" | "both" | null;
  applicantWeeklyHours: "under_5" | "5_8" | "8_plus" | null;
  isLead: boolean;
  isUser: boolean;
}

/** The locked-rate line shown instead of a closing date. */
export function priceLockLine(offer: Pick<Offer, "price" | "priceLockReason" | "priceLockEndsAt">, naira: (amount: number) => string): string {
  if (offer.priceLockReason === "next_programme") {
    const until = offer.priceLockEndsAt ? ` Start by ${formatClosingDate(offer.priceLockEndsAt)}, ${formatClosingTime(offer.priceLockEndsAt)} to keep it.` : "";
    return `As a SkillsAir graduate, you can start your next programme at ${naira(offer.price)} a month.${until}`;
  }
  return `Your rate is locked at ${naira(offer.price)} a month, because you joined during the Access Scholarship.`;
}

/** "Friday 31 October" in Lagos time. */
export function formatClosingDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" }).format(new Date(iso));
}

/** "31 October" in Lagos time. */
export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Africa/Lagos" }).format(new Date(iso));
}

/** "11:59pm" in Lagos time. */
export function formatClosingTime(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Lagos" })
    .format(new Date(iso))
    .replace(" ", "")
    .toLowerCase();
}
