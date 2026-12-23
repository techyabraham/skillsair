import { naira, site } from "@/content/site";
import { SITE_URL } from "@/lib/seo/site";

/**
 * The SkillsAir Help Center (/help). Imisi, the support agent, answers from these same articles
 * (it loads /api/help/articles), so the website and the chat always say the same thing.
 *
 * Rules for writing here:
 * - Facts only, checked against the product. No promises the product doesn't keep (no mentors,
 *   cohort groups, CV reviews by a person, job guarantees or past graduates' results).
 * - No scholarship prices: those change with each window and come from the offer. The standard
 *   fee and the certificate fee come from `site.programme` through the {tokens} below.
 * - Plain words, short paragraphs. Body format: paragraphs separated by a blank line, "- " bullets,
 *   "1. " steps, "## " subheadings, **bold** and [links](/path).
 */

export type HelpCategoryId = "start" | "pay" | "learn" | "certificate" | "account" | "chat";

export const helpCategories: Array<{ id: HelpCategoryId; title: string; blurb: string }> = [
  { id: "start", title: "Getting started", blurb: "What SkillsAir is, choosing a programme and applying" },
  { id: "pay", title: "Prices and payments", blurb: "The scholarship, paying, renewals and payment problems" },
  { id: "learn", title: "Learning", blurb: "Your plan, lessons, quizzes and the final exam" },
  { id: "certificate", title: "Certificates and opportunities", blurb: "Certificates, internships and laptop support" },
  { id: "account", title: "Your account", blurb: "Logging in, your details, messages and privacy" },
  { id: "chat", title: "Help and safety", blurb: "Chatting with Imisi, refunds and staying safe" },
];

export interface HelpArticle {
  slug: string;
  category: HelpCategoryId;
  title: string;
  /** One sentence: shown in lists and search results. */
  summary: string;
  body: string;
  /** Extra words people search with. */
  keywords?: string[];
  related?: string[];
  updated: string;
}

const tokens: Record<string, string> = {
  certificateFee: naira(site.programme.certificatePrice),
  standardFee: naira(site.programme.standardFee),
  standardMonthly: naira(site.programme.standardMonthlyFee),
  weeks: String(site.programme.planWeeks),
  hours: String(site.programme.weeklyHours),
  teamHours: site.advisor.hours,
  laptops: String(site.laptopSupport.perCohort),
  cohort: site.programme.currentCohort,
};

const fill = (text: string) => text.replace(/\{(\w+)\}/g, (match, key: string) => tokens[key] ?? match);

const RAW: HelpArticle[] = [
  // ── Getting started ────────────────────────────────────────────────────────────────────
  {
    slug: "what-is-skillsair",
    category: "start",
    title: "What is SkillsAir?",
    summary: "Affordable, job-ready tech training online, built for young Africans.",
    keywords: ["about", "who", "company", "online school"],
    related: ["is-skillsair-legit", "how-learning-works", "how-to-apply"],
    updated: "2026-12-23",
    body: `SkillsAir is an online school for job-ready tech skills, made for learners in Nigeria and across Africa. Programmes are grouped into schools, such as the School of Data and the School of Design, and every programme starts from zero.

You learn on your own dashboard with short video lessons, practice, quizzes and projects, following a guided {weeks}-week plan of about {hours} hours a week. Classes are 100% online: there are no physical classes.

SkillsAir is run by SKILLS AIR LIMITED (RC 9272398), Osifila Street, Anifowose, Ikeja, Lagos. The founder, Abraham Akinwumi, started it because talented young people were priced out of quality tech training.

SkillsAir is new, and the current cohort is its first, so there are no past graduates' results to show yet. Every programme page shows the full curriculum and a free preview lesson, so you can judge for yourself.`,
  },
  {
    slug: "is-skillsair-legit",
    category: "start",
    title: "Is SkillsAir legit?",
    summary: "Yes: a registered Nigerian company, with payments through Paystack.",
    keywords: ["scam", "real", "trust", "registered", "cac", "fake"],
    related: ["pay-safely", "what-is-skillsair", "refund-policy"],
    updated: "2026-12-23",
    body: `Yes. SkillsAir is run by SKILLS AIR LIMITED, registered with the Corporate Affairs Commission (RC 9272398), with an office in Ikeja, Lagos.

- Payments go through Paystack, a licensed Nigerian payment company. Your price is shown on your offer before you pay.
- Your programme appears on your dashboard as soon as your payment is confirmed.
- There's a refund promise: see the [refund policy](/refunds).
- You can chat with Imisi on this site any time, or email hello@skillsair.com.

Be careful of anyone who asks you to pay into a personal account, or who promises you a job. SkillsAir never does either. See [Paying safely](/help/pay-safely).`,
  },
  {
    slug: "not-a-job",
    category: "start",
    title: "Is this a job offer?",
    summary: "No. The Access Scholarship is reduced-price tech training, not a job or vacancy.",
    keywords: ["vacancy", "job", "recruitment", "hiring", "employment", "whatsapp group advert"],
    related: ["internships", "what-is-skillsair"],
    updated: "2026-12-23",
    body: `No. Some adverts for SkillsAir are shared in WhatsApp groups, and they can look like job adverts. SkillsAir isn't offering jobs: the Access Scholarship is online tech training at a reduced monthly price.

What it can lead to: once you finish and earn your certificate, you get access to internship openings from our partner organisations. That isn't a job guarantee. See [Internships after your certificate](/help/internships).`,
  },
  {
    slug: "how-to-apply",
    category: "start",
    title: "How do I apply and enrol?",
    summary: "Apply in about a minute, see your personal offer, create your password and pay.",
    keywords: ["register", "sign up", "join", "enrol", "enroll", "start"],
    related: ["choose-a-programme", "access-scholarship", "ways-to-pay", "enrol-in-chat"],
    updated: "2026-12-23",
    body: `1. Go to [skillsair.com/apply](/apply) and tell us a little about you and the programme you want.
2. You'll see your personal offer straight away, with your price and the scholarship closing date.
3. Create your password. Your email becomes your login.
4. Pay by bank transfer, OPay or card (through Paystack).

Your programme appears on your dashboard as soon as the payment is confirmed, and you can start immediately.

If you stop halfway, you can carry on from where you left off: use the link in your SkillsAir email or message, or start again at [skillsair.com/apply](/apply).

Prefer to do it in a chat? Imisi can enrol you right there: see [Enrolling in the chat](/help/enrol-in-chat).`,
  },
  {
    slug: "choose-a-programme",
    category: "start",
    title: "Which programme should I choose?",
    summary: "Start from your goal, or take the free 3-minute career quiz.",
    keywords: ["quiz", "best course", "which course", "recommend", "career"],
    related: ["do-i-need-experience", "phone-or-laptop", "how-to-apply"],
    updated: "2026-12-23",
    body: `Start from what you want: a job, freelance work, or a skill for your own business. Then look at the programmes in each school: every programme page shows the full curriculum, what you'll be able to do, what device you need and a free preview lesson.

Not sure? Take the free [career quiz](/quiz). It takes about 3 minutes and suggests the programmes that fit you.

You can also ask Imisi in the chat: tell it your goal and it will suggest one programme.`,
  },
  {
    slug: "do-i-need-experience",
    category: "start",
    title: "Do I need any experience?",
    summary: "No. Every programme starts from zero.",
    keywords: ["beginner", "no experience", "background", "degree", "requirements"],
    related: ["phone-or-laptop", "choose-a-programme"],
    updated: "2026-12-23",
    body: `No. Every programme starts from the basics, and you can watch a free preview lesson before you apply. Any software you need, such as design tools, is introduced in the lessons.`,
  },
  {
    slug: "phone-or-laptop",
    category: "start",
    title: "Can I learn with only my phone?",
    summary: "It depends on the programme: some work fully on a phone, others need a laptop.",
    keywords: ["phone", "laptop", "device", "computer", "smartphone", "ram"],
    related: ["laptop-support", "choose-a-programme"],
    updated: "2026-12-23",
    body: `It depends on the programme, and each programme page lists exactly what you'll need. Look for the 📱 badge on programmes that work fully on a phone.

- **Work fully on a phone:** Smartphone Videography & Content Creation, Mobile Graphics Design and Product Management.
- **Phone or laptop:** UI/UX Design.
- **Start on a phone, laptop for some parts:** Data Analysis (its statistics chapter needs desktop Excel).
- **Need a laptop:** Cyber Security and Ethical Hacking, Web Development and Mobile App Development. Practical labs run on your own laptop.

No laptop yet? Choose a phone-friendly programme, or start on your phone and borrow a laptop from family, a friend or a tech hub for the practical parts.

SkillsAir doesn't give laptops before or during a programme. [Laptop support](/help/laptop-support) is for certified graduates.`,
  },
  {
    slug: "what-is-a-cohort",
    category: "start",
    title: "What is a cohort?",
    summary: "Everyone who enrols during the same enrolment period.",
    keywords: ["cohort", "batch", "intake", "class"],
    related: ["access-scholarship", "laptop-support"],
    updated: "2026-12-23",
    body: `A cohort is everyone who enrols during the same enrolment period, whether on the scholarship or the standard fee. The current cohort runs {cohort}.

You don't wait for a class to start: you begin as soon as you've paid (or on the start date you chose), and you study at your own pace.`,
  },

  // ── Prices and payments ────────────────────────────────────────────────────────────────
  {
    slug: "access-scholarship",
    category: "pay",
    title: "How does the Access Scholarship work?",
    summary: "During a scholarship window you pay a low monthly price instead of the standard fee.",
    keywords: ["price", "cost", "how much", "fee", "scholarship", "cheap", "discount", "deadline"],
    related: ["monthly-payments", "ways-to-pay", "no-discounts"],
    updated: "2026-12-23",
    body: `The standard fee for a programme is {standardFee}, or {standardMonthly} a month. During each Access Scholarship window, new learners pay a much lower monthly price instead. Your exact price and the window's closing date are on your personal offer before you pay, and Paystack's payment fee is shown at checkout.

- **It's monthly.** You pay one month at a time while you study. Each programme is designed to take about 3 months.
- **Your rate stays.** If you join during a window, you keep the monthly rate you joined on while you study.
- **After the window closes**, the standard fee applies to new learners until the next window opens.

Why is it so much cheaper? There's no catch: the scholarship exists so talented young people aren't priced out of quality training.

Ask Imisi in the chat for today's price for any programme.`,
  },
  {
    slug: "no-discounts",
    category: "pay",
    title: "Can I get a discount or a free place?",
    summary: "The scholarship price is already the reduced price.",
    keywords: ["discount", "coupon", "promo code", "free", "cheaper", "can't afford", "reduce"],
    related: ["access-scholarship", "monthly-payments"],
    updated: "2026-12-23",
    body: `The scholarship price is already the reduced price: much lower than the standard fee of {standardFee}. Coupons are rare and we can't promise one.

If money is tight right now, remember you only pay one month at a time, so you never commit to the whole programme at once. You can also choose a later start date when you enrol.`,
  },
  {
    slug: "ways-to-pay",
    category: "pay",
    title: "How can I pay?",
    summary: "Bank transfer, OPay or card, all through Paystack.",
    keywords: ["pay", "payment", "card", "transfer", "opay", "ussd", "paystack", "bank"],
    related: ["monthly-payments", "someone-else-pays", "payment-failed", "pay-safely"],
    updated: "2026-12-23",
    body: `All payments go through Paystack. At checkout you can choose:

- **Bank transfer** (recommended): Paystack gives you a one-time account number to send the exact amount to from any bank app.
- **OPay:** pay from your OPay account.
- **Paystack:** card, USSD, QR and every other option Paystack offers.

With bank transfer, the account name shown may be Paystack's, not SkillsAir's: that's normal, because Paystack collects the payment for us.

Your full total, including Paystack's fee, is shown before you pay. Receipts are in your dashboard under [Orders](/dashboard/orders).`,
  },
  {
    slug: "monthly-payments",
    category: "pay",
    title: "How do monthly payments and renewals work?",
    summary: "Each payment gives a month of access; card plans renew automatically, transfers don't.",
    keywords: ["subscription", "renew", "renewal", "monthly", "next month", "cancel", "stop paying", "grace"],
    related: ["cancel-plan", "ways-to-pay", "access-scholarship"],
    updated: "2026-12-23",
    body: `Your programme is a monthly subscription. Each payment gives you a month of access from the day you were enrolled, and the next payment is due on the same date the following month, until you finish.

- **Paid by card through Paystack:** renews automatically each month from the same card.
- **Paid by bank transfer or OPay:** you pay each month yourself. We remind you a few days before it's due, and you keep access for 3 days after the month ends while you pay.

Keep your subscription until you finish your programme. You can stop at any time: see [Cancelling your monthly plan](/help/cancel-plan).`,
  },
  {
    slug: "cancel-plan",
    category: "pay",
    title: "How do I cancel my monthly plan?",
    summary: "Cancel a card plan on your Subscription page; transfer payments simply stop when you stop paying.",
    keywords: ["cancel", "stop", "unsubscribe payment", "end subscription"],
    related: ["monthly-payments", "refund-policy"],
    updated: "2026-12-23",
    body: `There's no contract for the whole programme.

- **Card plans:** go to your dashboard's [Subscription](/dashboard/subscription) page and cancel. You keep access until the end of the month you've paid for, and you won't be charged again.
- **Bank transfer or OPay:** nothing to cancel. Your access ends when the paid month (and the 3 extra days) runs out, unless you pay again.

Cancelling stops future payments. It isn't a refund: see the [refund policy](/refunds).`,
  },
  {
    slug: "someone-else-pays",
    category: "pay",
    title: "Can a parent, sponsor or friend pay for me?",
    summary: "Yes: by bank transfer, OPay or their own card.",
    keywords: ["sponsor", "parent", "dad", "mum", "friend pays", "pay for someone"],
    related: ["ways-to-pay", "enrol-in-chat"],
    updated: "2026-12-23",
    body: `Yes. Create your account first, then:

- they can pay by **bank transfer or OPay** using your offer link: each payment covers one month;
- or enter **their own card** on the Paystack page, so the monthly payment renews from their card.

Imisi can also set up a bank transfer for them right in the chat, and can write you a short message with the price and link to forward to them.`,
  },
  {
    slug: "enrol-in-chat",
    category: "pay",
    title: "Can I enrol and pay in the chat?",
    summary: "Yes. Imisi takes your details and gives you a one-time account number to pay by transfer.",
    keywords: ["chat enrol", "whatsapp enrol", "pay in chat", "account number"],
    related: ["ways-to-pay", "pay-safely", "how-to-apply"],
    updated: "2026-12-23",
    body: `Yes. Tell Imisi the programme you want, and it will:

1. confirm today's price and ask when you'd like to start;
2. take your first name, last name and email (your email becomes your login);
3. read everything back for you to confirm;
4. give you a one-time Paystack account number, the exact amount and when the number expires.

Transfer the exact amount once, from any bank app or OPay. A few minutes after it arrives, you'll get a confirmation in the chat with your login link, and new learners get an email to set their password.`,
  },
  {
    slug: "payment-failed",
    category: "pay",
    title: "I was debited but my payment failed",
    summary: "Banks usually reverse it automatically. If not, send us your reference and we'll sort it within 24 hours.",
    keywords: ["debited", "failed", "deducted", "money gone", "not enrolled", "paid but", "reference", "SAS"],
    related: ["paid-no-access", "ways-to-pay", "refund-policy"],
    updated: "2026-12-23",
    body: `Sometimes the checkout shows a failure even though the payment went through, and sometimes a bank debits you for a payment that really failed.

1. **Check your dashboard first.** If the programme is there, the payment worked.
2. **If you were debited and it failed,** your bank usually reverses it automatically within 24 hours.
3. **Still not sorted?** Send your payment reference (it starts with SAS-) to Imisi in the chat. Imisi can check it with Paystack straight away and, if the payment went through, enrol you on the spot. Anything it can't fix goes to the team, and it's resolved within 24 hours.

You can try again at any time with bank transfer or OPay from your offer link.`,
  },
  {
    slug: "paid-no-access",
    category: "pay",
    title: "I paid but can't see my programme",
    summary: "Log in with the email you paid with; if it's still missing, send Imisi your reference.",
    keywords: ["paid", "no access", "can't see course", "not on dashboard", "missing course"],
    related: ["payment-failed", "log-in"],
    updated: "2026-12-23",
    body: `1. Log in at [skillsair.com/login](/login) with **the email you paid with**. A different email opens a different account.
2. Look on your [dashboard](/dashboard): your programme appears there once the payment is confirmed. Bank transfers can take a few minutes.
3. Still missing? Send your payment reference (it starts with SAS-) to Imisi in the chat. It checks the payment with Paystack and enrols you straight away if the money arrived.`,
  },
  {
    slug: "pay-safely",
    category: "pay",
    title: "Paying safely",
    summary: "Pay only through checkout, Paystack's account number or an account named Skills Air Limited.",
    keywords: ["scam", "fraud", "fake account", "safe", "personal account", "security"],
    related: ["is-skillsair-legit", "ways-to-pay", "never-share"],
    updated: "2026-12-23",
    body: `- Pay only through the SkillsAir checkout, the one-time Paystack account number Imisi gives you in the chat, or, if the team tells you to, an account named **Skills Air Limited**.
- SkillsAir never asks you to pay into a personal account.
- SkillsAir never asks for your card number, PIN, OTP or password, in the chat or anywhere else.
- Nobody from SkillsAir will promise you a job in return for payment.

If something doesn't look right, stop and ask Imisi in the chat before you pay.`,
  },

  // ── Learning ───────────────────────────────────────────────────────────────────────────
  {
    slug: "how-learning-works",
    category: "learn",
    title: "How does learning work?",
    summary: "Short video lessons on your dashboard, with practice, quizzes and projects, on a guided plan.",
    keywords: ["classes", "online", "physical", "teacher", "live", "how it works", "whatsapp class"],
    related: ["guided-plan", "quizzes-and-exam", "bonus-courses"],
    updated: "2026-12-23",
    body: `Everything happens on your dashboard at [skillsair.com/dashboard](/dashboard), on a phone or laptop browser, or in the SkillsAir app. Classes are 100% online: there are no physical classes, and learning doesn't happen on WhatsApp.

- **Lessons** are short recorded videos (often 8–15 minutes), with reading, practice and assignments.
- **Quizzes** come after every chapter, and there's a final exam at the end.
- **Projects** let you practise the real work.
- There's no live teacher or group chat: you learn at your own pace and get help from Imisi and the team whenever you need it.

You can start as soon as you've paid, or on the start date you chose.`,
  },
  {
    slug: "guided-plan",
    category: "learn",
    title: "How does the {weeks}-week plan work?",
    summary: "About {hours} hours a week, a lesson or two each weekday, and you're never locked in.",
    keywords: ["plan", "schedule", "weeks", "how long", "hours", "behind", "self-paced", "chapter view"],
    related: ["how-learning-works", "monthly-payments"],
    updated: "2026-12-23",
    body: `Each programme follows a guided {weeks}-week plan at about {hours} hours a week: a lesson or two each weekday, with weekends for catching up. You get weekly goals and a reminder every Monday.

- **Go ahead any time.** You can do future weeks' lessons early.
- **Fell behind?** Move your plan to fit your life from your plan settings.
- **Prefer to see everything?** Switch to chapter view (self-paced) in your plan settings.

On a monthly plan, your access continues while your subscription is active, so you can take longer if you need to.`,
  },
  {
    slug: "quizzes-and-exam",
    category: "learn",
    title: "Quizzes and the final exam",
    summary: "A quiz after every chapter, and a timed final exam for your certificate (70% to pass).",
    keywords: ["quiz", "exam", "test", "pass mark", "retake", "attempts", "distinction", "score"],
    related: ["certificate", "verify-certificate"],
    updated: "2026-12-23",
    body: `## Chapter quizzes
- After every chapter, about 10 questions. You need 70% to pass.
- After 3 tries without passing, wait 10 minutes and try again.

## The final exam
- A timed exam at the end of your programme: up to 40 questions in 60 minutes (shorter programmes have a shorter exam).
- You need 70% to pass. A score of 85% or more is a pass with distinction, shown on your certificate.
- If you don't pass, you get 3 attempts, then a 48-hour wait before your next 3.
- The final exam is part of getting your certificate: you pay the certificate fee, then take the exam. The fee covers every retake. See [Your certificate](/help/certificate).`,
  },
  {
    slug: "bonus-courses",
    category: "learn",
    title: "What do I get besides my programme?",
    summary: "The Freelance Academy plus free CV & LinkedIn and Freelancing courses.",
    keywords: ["freelance academy", "cv", "linkedin", "bonus", "extra", "free courses"],
    related: ["how-learning-works", "internships"],
    updated: "2026-12-23",
    body: `- **Freelance Academy:** comes free with every enrolment and shows as a second programme on your dashboard. It teaches how to find freelance and remote clients.
- **CV & LinkedIn** and **Freelancing** courses: free while your enrolment is active, or after it ends if you were enrolled for at least two months.

You can also take more than one programme if you have the time. Each one is enrolled and paid for separately.`,
  },
  {
    slug: "lesson-problems",
    category: "learn",
    title: "A lesson won't play or my progress isn't saving",
    summary: "Quick fixes for 'video not available', videos that won't play and progress that doesn't save.",
    keywords: ["video not available", "not playing", "buffering", "progress", "mark as done", "stuck", "error", "blank page"],
    related: ["how-learning-works", "chat-with-imisi"],
    updated: "2026-12-23",
    body: `- **"Video not available", or a clip much shorter than the menu says:** some lessons are reading files or exercises that are labelled as videos. Mark the lesson as done and tap Next, and tell Imisi which programme and lesson, so we can fix the label.
- **A video won't play:** check your network (try Wi-Fi, or reload the page). Still stuck? Tell Imisi the programme and lesson.
- **Progress not saving, or "Mark as done" does nothing:** refresh the page and try again. A weak network is the usual cause. If it keeps happening, tell Imisi.
- **A blank page or an error:** refresh, or try another browser.

Every problem you report goes to the team so it gets fixed for everyone.`,
  },

  // ── Certificates and opportunities ─────────────────────────────────────────────────────
  {
    slug: "certificate",
    category: "certificate",
    title: "Your certificate",
    summary: "Optional, {certificateFee}, paid only when you finish: it includes your final exam.",
    keywords: ["certificate", "certificate fee", "certification", "10000", "10,000", "how much certificate"],
    related: ["quizzes-and-exam", "verify-certificate", "internships", "laptop-support"],
    updated: "2026-12-23",
    body: `The certificate fee is **{certificateFee}**. It's optional, and you pay it only when you've finished your programme (any time after).

1. Finish your programme.
2. Pay the certificate fee from your dashboard.
3. Take the final exam. The fee covers the exam, every retake, and your certificate when you pass.

Your certificate has a unique link employers can check, and you can add it to LinkedIn.

You don't need a certificate to learn, but you do need one to access internship openings and to apply for laptop support.`,
  },
  {
    slug: "verify-certificate",
    category: "certificate",
    title: "How employers can check a certificate",
    summary: "Every certificate has its own link that shows whether it's genuine.",
    keywords: ["verify", "check certificate", "employer", "genuine", "linkedin"],
    related: ["certificate"],
    updated: "2026-12-23",
    body: `Every SkillsAir certificate has a unique code and link: skillsair.com/certificates/verify/ followed by the code. Anyone can open it to see that the certificate is genuine, who it was issued to, the programme and the result.

Your certificates and their links are in your dashboard under [Certificates](/dashboard/certificates).`,
  },
  {
    slug: "internships",
    category: "certificate",
    title: "Internships after your certificate",
    summary: "Certified graduates get access to openings from partner organisations. It's not a job guarantee.",
    keywords: ["internship", "job", "placement", "employment", "work", "hire", "partners"],
    related: ["certificate", "not-a-job", "bonus-courses"],
    updated: "2026-12-23",
    body: `When you earn your certificate, you get access to internship openings from SkillsAir's partner organisations. Partners share openings with certified graduates and invite them to interviews, and graduates who succeed at the interview are taken on.

- It isn't automatic, and SkillsAir doesn't guarantee a job or an internship. Be careful of anyone who does.
- The partner network is new and growing.
- While you look, the free Freelance Academy teaches how to find freelance and remote clients.`,
  },
  {
    slug: "laptop-support",
    category: "certificate",
    title: "Laptop support",
    summary: "{laptops} laptops each cohort for certified graduates who need one most.",
    keywords: ["laptop", "free laptop", "giveaway", "computer", "fccpc"],
    related: ["certificate", "phone-or-laptop"],
    updated: "2026-12-23",
    body: `Each cohort, {laptops} laptops go to certified graduates who need one most. Once you have your certificate, apply from your dashboard and tell us your story. A panel chooses the applicants with the greatest need. The promotion is approved by the FCCPC, and the full rules are on the [official rules](/laptop-rules) page.

Laptop support comes after certification: SkillsAir doesn't give laptops before or during a programme.`,
  },

  // ── Your account ───────────────────────────────────────────────────────────────────────
  {
    slug: "log-in",
    category: "account",
    title: "I can't log in",
    summary: "Use the email you paid with, or reset your password.",
    keywords: ["login", "log in", "password", "forgot password", "reset", "sign in", "locked out"],
    related: ["paid-no-access", "change-details"],
    updated: "2026-12-23",
    body: `- Log in at [skillsair.com/login](/login) with the email address you paid with. It works on any browser or device.
- Forgot your password? Use [Forgot password](/forgot-password) and we'll email you a reset link.
- No email? Check your spam or promotions folder. Imisi can also send the reset link to your account email: it always goes to your email, never into the chat.`,
  },
  {
    slug: "change-details",
    category: "account",
    title: "Changing your email, name or certificate name",
    summary: "Ask Imisi and a team member will make the change.",
    keywords: ["change email", "wrong email", "name", "merge accounts", "two accounts", "certificate name"],
    related: ["log-in", "your-data"],
    updated: "2026-12-23",
    body: `To change the email on your account, merge two accounts, or correct the name on a certificate, ask Imisi in the chat. A team member makes these changes, so Imisi passes your request on with everything you've told it, and you'll hear back in the same chat.

You can update your other profile details yourself under [Profile](/dashboard/profile).`,
  },
  {
    slug: "messages-and-emails",
    category: "account",
    title: "Stopping messages and emails",
    summary: "Reply STOP on WhatsApp, or use the unsubscribe link in any email.",
    keywords: ["stop", "unsubscribe", "spam", "too many messages", "whatsapp messages", "emails"],
    related: ["your-data"],
    updated: "2026-12-23",
    body: `- **WhatsApp:** reply STOP to stop marketing messages. Reply START to turn them back on.
- **Email:** use the unsubscribe link at the bottom of any marketing email, or choose what you get on the [email preferences](/email-preferences) page.

You'll still get messages you need, such as payment receipts and password resets.`,
  },
  {
    slug: "your-data",
    category: "account",
    title: "Your data and privacy",
    summary: "How to see, correct or delete your data.",
    keywords: ["data", "privacy", "delete account", "personal data", "ndpa", "gdpr"],
    related: ["messages-and-emails"],
    updated: "2026-12-23",
    body: `You can ask to see, correct, download or delete your personal data, or withdraw a consent you gave. Email hello@skillsair.com from the address on your account, or ask Imisi in the chat, and we'll reply within 30 days.

How we collect and use your data, who we share it with and how long we keep it is all in the [privacy notice](/privacy). Cookies are explained in the [cookie policy](/cookies).`,
  },

  // ── Help and safety ────────────────────────────────────────────────────────────────────
  {
    slug: "chat-with-imisi",
    category: "chat",
    title: "Chatting with Imisi",
    summary: "Imisi answers straight away, day or night, and a colleague can join whenever you need one.",
    keywords: ["imisi", "support", "help", "contact", "customer care", "human", "agent", "bot", "whatsapp"],
    related: ["refund-policy", "never-share"],
    updated: "2026-12-23",
    body: `Imisi is SkillsAir's virtual assistant. Tap the chat button on any page and Imisi answers straight away, day or night. It can:

- answer questions about programmes, prices and payments;
- enrol you and set up a bank transfer in the chat;
- check a payment and fix one that went through without giving you access;
- send you a login link and help with lesson problems.

A team member can join the chat whenever you need one: just ask. The team is available {teamHours}; outside those hours, Imisi tells you when they'll reply.

The chat is for support: it's text only, so please type rather than send voice notes. Learning happens on your dashboard.`,
  },
  {
    slug: "refund-policy",
    category: "chat",
    title: "Refunds",
    summary: "Request within 24 hours of paying, after completing at least one chapter or 5 lessons.",
    keywords: ["refund", "money back", "return", "cancel and refund"],
    related: ["cancel-plan", "payment-failed"],
    updated: "2026-12-23",
    body: `You can ask for a refund of your programme fee within 24 hours of paying, once you've completed at least one chapter or 5 lessons, so you've genuinely tried it.

To ask, chat with Imisi or email hello@skillsair.com with your payment reference. A team member reviews every request on working days.

Debited for a payment that failed? That isn't a refund request: see [I was debited but my payment failed](/help/payment-failed). The full rules are in the [refund policy](/refunds).`,
  },
  {
    slug: "never-share",
    category: "chat",
    title: "What we'll never ask you for",
    summary: "Your password, card details, PIN or OTP: never, anywhere.",
    keywords: ["password", "otp", "pin", "card", "bvn", "scam", "phishing"],
    related: ["pay-safely", "chat-with-imisi"],
    updated: "2026-12-23",
    body: `SkillsAir, Imisi and the team will never ask for:

- your password;
- your card number, PIN or OTP;
- your BVN or bank login.

If anyone asks for these in SkillsAir's name, don't share them, and tell us in the chat. Login links always go to your account email, never into a chat.`,
  },
];

export const helpArticles: HelpArticle[] = RAW.map((article) => ({
  ...article,
  title: fill(article.title),
  summary: fill(article.summary),
  body: fill(article.body),
}));

export const helpArticle = (slug: string) => helpArticles.find((article) => article.slug === slug);

/** Plain text for search and for Imisi (links become "label (url)"). */
export function plainText(body: string, siteUrl = SITE_URL): string {
  return body
    .replace(/\[([^\]]+)\]\((\/[^)]*)\)/g, (_, label: string, href: string) => `${label} (${siteUrl}${href})`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/^## /gm, "");
}
