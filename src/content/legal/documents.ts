import { naira, site } from "@/content/site";

/**
 * Built-in text for /privacy, /terms, /refunds and /cookies. A page published in Studio (the
 * `pages` collection, same slug) replaces it, so the owner and the lawyer can edit there.
 *
 * Written for SKILLS AIR LIMITED from what the product actually does (checked 23 Dec 2026):
 * Nigeria Data Protection Act 2023, the NDPC General Application and Implementation Directive
 * 2025, and the Federal Competition and Consumer Protection Act 2018. Not legal advice: the
 * owner's lawyer should review it.
 *
 * Body format: see src/components/content/Prose.tsx.
 */

export interface LegalSection {
  id: string;
  heading: string;
  body: string;
}

export interface LegalDoc {
  slug: "privacy" | "terms" | "refunds" | "cookies";
  title: string;
  updated: string;
  intro: string;
  /** "The short version": 3–6 plain bullets. */
  summary: string[];
  sections: LegalSection[];
}

const COMPANY = `${site.legalName} (${site.cacNumber}), Osifila Street, Anifowose, Ikeja, Lagos, Nigeria`;
const EMAIL = "hello@skillsair.com";
const CERT = naira(site.programme.certificatePrice);

export const privacyNotice: LegalDoc = {
  slug: "privacy",
  title: "Privacy notice",
  updated: "2026-12-23",
  intro: `This notice explains what personal data SkillsAir collects, why, who we share it with, how long we keep it and the rights you have. It covers skillsair.com, the SkillsAir app, the chat with Imisi, our WhatsApp line, our emails, and the ambassador programme.`,
  summary: [
    "We collect what we need to send your offer, run your programme, take payments and support you.",
    "We send marketing only if you said yes, and you can stop at any time (reply STOP, or unsubscribe).",
    "Paystack handles card and bank details: we never see or store your card number.",
    "Your chat messages are read by Imisi, our AI assistant, to answer you; a person can join whenever you ask.",
    "Measurement cookies (Google Analytics, Meta Pixel) load only if you accept them.",
    `You can see, correct, download or delete your data: email ${EMAIL}.`,
  ],
  sections: [
    {
      id: "who-we-are",
      heading: "Who we are",
      body: `SkillsAir is run by ${COMPANY}. We are the data controller for the personal data described here, which means we decide how and why it's used.

Contact us about privacy at **${EMAIL}** (put "Privacy" in the subject), or in the chat on this site.`,
    },
    {
      id: "what-we-collect",
      heading: "What we collect",
      body: `## Information you give us
- **When you apply:** your name, email address, WhatsApp number, and your answers about the programme you want, your current situation, your device and the time you have each week.
- **Your account:** your login email, password (stored only in scrambled, hashed form), and profile details you add.
- **Payments:** the programme, amount, date, payment method type and Paystack's payment reference. Paystack collects your card or bank details: we never see or store your card number, PIN or OTP.
- **Learning:** lessons completed, quiz and exam results, projects you submit and your certificates.
- **Messages:** what you write to Imisi or our team in the chat, on WhatsApp or by email, including any screenshots you send.
- **Laptop support applications:** the story and details you choose to share.
- **Ambassadors:** if you join the ambassador programme, your referral code, the people you refer, your commissions, and the bank account you give us for payouts.

## Information collected automatically
- **Device and usage:** pages visited, your browser and device type, approximate location from your IP address, and errors, so the site works and stays secure.
- **Where you came from:** the advert, link or ambassador code that brought you, kept with your application.
- **Cookies:** see our [cookie policy](/cookies). Measurement cookies are used only if you accept them.

## Information from others
- **Paystack** tells us whether a payment succeeded.
- **An ambassador's link** tells us who referred you.`,
    },
    {
      id: "how-we-use",
      heading: "How we use it, and our lawful basis",
      body: `| What we do | Why | Lawful basis |
| --- | --- | --- |
| Send your offer and enrol you | You asked for it | Taking steps to enter a contract with you |
| Run your account, programme, quizzes, exams and certificates | To provide the service you paid for | Contract |
| Take payments and keep records | To charge you correctly and meet tax and accounting law | Contract; legal obligation |
| Answer your messages and fix problems | To support you | Contract; legitimate interests |
| Send reminders about your plan, renewals and unfinished applications | To help you finish what you started | Legitimate interests (you can opt out) |
| Send news, offers and scholarship deadlines | Only if you ticked the consent box | Consent |
| Measure and improve the site and adverts | To understand what works | Consent (measurement cookies) |
| Prevent fraud and keep the service secure | To protect you and us | Legitimate interests; legal obligation |
| Choose laptop support recipients | To run the promotion fairly | Consent (you apply) |
| Pay ambassador commissions | To run the ambassador programme | Contract |`,
    },
    {
      id: "imisi",
      heading: "Imisi, our AI assistant",
      body: `Imisi is SkillsAir's virtual assistant. It is an AI system (it uses Claude, made by Anthropic) that reads your messages and answers them, using our Help Center and, when you're signed in or have verified your email, your own account details.

- Imisi can look up your programmes, payments and certificates only after it has confirmed who you are.
- It doesn't make decisions about you that have legal or similarly significant effects on its own. Refunds, account changes and laptop support are decided by people.
- You can ask for a person at any time, and a team member will continue the chat.
- Our team may read conversations to help you and to improve Imisi's answers.

Anthropic processes messages for us to produce Imisi's replies. Under our agreement it does not use them to train its models, and it deletes them within 30 days.`,
    },
    {
      id: "marketing",
      heading: "Marketing messages",
      body: `We only send marketing messages if you ticked the consent box (it's never pre-ticked). We record the words you agreed to and when.

- **WhatsApp:** reply STOP to stop. Reply START to turn messages back on.
- **Email:** use the unsubscribe link in any marketing email, or the [email preferences](/email-preferences) page.

You'll still receive messages you need, such as receipts, password resets and important account notices.`,
    },
    {
      id: "sharing",
      heading: "Who we share it with",
      body: `We don't sell your personal data. We share it only with service providers who process it on our behalf under contract, and only what each needs:

| Provider | What they do | Where |
| --- | --- | --- |
| Paystack | Payments | Nigeria |
| Anthropic | Powers Imisi's replies | United States |
| Meta (WhatsApp Business) | Messaging on WhatsApp | Global |
| Resend | Sending emails | United States |
| Contabo | Hosting our servers and databases | Germany (EU) |
| Cloudflare | Security, network and file storage | Global |
| Google (Analytics) | Site measurement, only with your consent | Global |
| Meta (Pixel) | Advert measurement, only with your consent | Global |

We also share data:
- with the ambassador who referred you (if one did): your first name and last initial, the programme, how far you've got (applied, created an account, paid) and when, so they can see their referrals and be paid commission. If we switch it on for the programme, they may also see your email;
- with a partner organisation for an internship opening, but only when you choose to apply for it;
- when the law requires it, for example with a regulator, the police or a court, or to protect someone's safety.

Our chat system (Chatwoot) runs on our own servers.`,
    },
    {
      id: "transfers",
      heading: "Transfers outside Nigeria",
      body: `Some of our providers process data outside Nigeria (see the table above). When they do, we rely on the safeguards the Nigeria Data Protection Act 2023 allows, mainly contracts with data protection terms, and we send only the data the service needs.`,
    },
    {
      id: "retention",
      heading: "How long we keep it",
      body: `| Data | How long |
| --- | --- |
| Applications from people who don't enrol | 2 years after your last contact with us |
| Your account and learning records | While your account is open, then 2 years after your last activity |
| Certificates and their verification records | For as long as the certificate can be verified, so employers can check it |
| Payment and tax records | 6 years, as Nigerian tax and company law requires |
| Chat and WhatsApp messages | 2 years after the conversation ends |
| Consent records and opt-outs | As long as we keep your contact details, plus 2 years |
| Measurement cookies | See the [cookie policy](/cookies) |

When we no longer need data, we delete it or make it anonymous.`,
    },
    {
      id: "security",
      heading: "How we protect it",
      body: `We use encrypted connections (HTTPS) everywhere, hashed passwords, access limited to the people who need it, signed connections between our systems, and regular backups. Imisi can't see your password or card details, and it sends login links only to your account email.

No system is perfectly secure. If a breach puts your rights at high risk, we'll tell you and the Nigeria Data Protection Commission as the law requires.`,
    },
    {
      id: "rights",
      heading: "Your rights",
      body: `Under the Nigeria Data Protection Act 2023 you can:

- **see** the personal data we hold about you and get a copy;
- **correct** data that's wrong or incomplete;
- **delete** your data, where we don't need to keep it by law;
- **restrict** or **object** to how we use it, including for direct marketing;
- **move** your data: ask for it in a common, machine-readable format;
- **withdraw consent** at any time, without affecting what we did before;
- **not be subject to a decision made only by automated means** that has legal or similarly significant effects on you.

To use any right, email **${EMAIL}** from the address on your account, or ask in the chat. We may ask you to confirm who you are. We'll reply within 30 days.

If you're unhappy with how we've handled your data, please tell us first so we can put it right. You can also complain to the **Nigeria Data Protection Commission** (ndpc.gov.ng).`,
    },
    {
      id: "children",
      heading: "Young learners",
      body: `SkillsAir is for learners aged 18 and over. If you're under 18, a parent or guardian must agree to you using SkillsAir and to this notice, and should be the one to pay. If we learn we hold data about a child without that agreement, we'll delete it.`,
    },
    {
      id: "changes",
      heading: "Changes to this notice",
      body: `We'll update this notice when what we do changes, and change the date at the top. If a change matters to you, we'll tell you by email or in your dashboard before it takes effect.`,
    },
  ],
};

export const termsOfService: LegalDoc = {
  slug: "terms",
  title: "Terms of service",
  updated: "2026-12-23",
  intro: `These terms are the agreement between you and ${COMPANY} ("SkillsAir", "we", "us") when you use skillsair.com, the SkillsAir app, the chat with Imisi or our WhatsApp line, or enrol in a programme. By creating an account or paying, you agree to them.`,
  summary: [
    "Your programme is a monthly subscription: each payment gives a month of access, and you can cancel at any time.",
    "Prices are shown before you pay. The price at checkout is the one you pay.",
    `The certificate is optional, costs ${CERT}, and is paid only when you finish.`,
    "We don't guarantee a job, an internship or a laptop.",
    "Your account is for you alone. Don't share it, copy the lessons, or cheat in exams.",
    "Nigerian law applies, and your rights under consumer protection law aren't affected.",
  ],
  sections: [
    {
      id: "account",
      heading: "Your account",
      body: `- You must be 18 or over, or have a parent's or guardian's agreement, to create an account.
- Give accurate details, and use an email address you can access: it's your login, and receipts and password resets go there.
- Keep your password private. Your account is for you alone: sharing it, or letting others learn on it, isn't allowed.
- Tell us straight away if you think someone else has used your account.`,
    },
    {
      id: "programmes",
      heading: "Programmes and access",
      body: `- Each programme is online and self-paced, with a guided ${site.programme.planWeeks}-week plan of about ${site.programme.weeklyHours} hours a week. It's designed to take about ${site.programme.durationMonths} months.
- Your access starts when your payment is confirmed (or on the start date you chose), and continues while your subscription is active.
- What each programme includes, and the device it needs, is described on its programme page. We may improve or update lessons over time; we won't remove a programme's core content while you're subscribed to it.
- The Freelance Academy is included with every enrolment. The free CV & LinkedIn and Freelancing courses are available while your enrolment is active, or after it ends if you were enrolled for at least two months.
- We may have to pause the service briefly for maintenance or because of problems outside our control. We'll keep that to a minimum.`,
    },
    {
      id: "prices",
      heading: "Prices and payments",
      body: `- **Standard fee:** ${naira(site.programme.standardFee)} for a programme, or ${naira(site.programme.standardMonthlyFee)} a month.
- **Access Scholarship:** during a scholarship window, new learners pay a reduced monthly price instead. Your exact price and the window's closing date are on your offer. If you join during a window, you keep the monthly rate you joined on while you study.
- Paystack's payment fee is added at checkout, and your full total is shown before you pay. The price at checkout is the price you pay; if a price is ever displayed wrongly anywhere else, the checkout price applies.
- Payments are processed by Paystack. By paying, you also agree to Paystack's terms.
- We never ask you to pay into a personal account. Payments made any other way than our checkout, a Paystack account number we give you, or an account named Skills Air Limited are not payments to SkillsAir.`,
    },
    {
      id: "renewals",
      heading: "Monthly renewals and cancelling",
      body: `- Each payment gives you a month of access from the day you were enrolled. The next payment is due on the same date the next month, until you finish your programme.
- **Card payments** renew automatically each month from the same card until you cancel.
- **Bank transfer and OPay payments** don't renew automatically: you pay each month. We'll remind you a few days before, and you keep access for 3 days after the month ends while you pay.
- You can cancel a card plan at any time on your dashboard's [Subscription](/dashboard/subscription) page. You keep access until the end of the month you've paid for. Cancelling stops future payments; it isn't a refund.`,
    },
    {
      id: "refunds",
      heading: "Refunds",
      body: `Refunds of the programme fee are covered by our [refund policy](/refunds), which forms part of these terms.`,
    },
    {
      id: "certificates",
      heading: "Certificates",
      body: `- The certificate is optional. The fee is ${CERT}, paid only after you finish your programme, and it covers your final exam (every retake included) and your certificate when you pass.
- You pass the final exam with 70% or more; 85% or more is a pass with distinction.
- Each certificate has a public verification link showing your name, the programme and the result.
- We may cancel a certificate obtained by cheating, by someone else taking the exam, or with false details, and the verification link will then show it's no longer valid.`,
    },
    {
      id: "opportunities",
      heading: "Internships and laptop support",
      body: `- Certified graduates get access to internship openings shared by our partner organisations. Partners decide who they take on. **We don't guarantee a job or an internship.**
- Laptop support is a promotion approved by the Federal Competition and Consumer Protection Commission. It's open only to certified graduates, and governed by its [official rules](/laptop-rules).`,
    },
    {
      id: "acceptable-use",
      heading: "Using SkillsAir fairly",
      body: `You agree not to:

- copy, record, download, share or sell lessons, quizzes, exams or other course materials;
- share your account, or sell or transfer access to someone else;
- cheat in quizzes or exams, or have someone else take them for you;
- use what you learn, especially in Cyber Security and Ethical Hacking, against any system you don't own or don't have written permission to test;
- harass our team or other people, or send unlawful, abusive or misleading content;
- try to break, overload or get around the security of the site, the app or Imisi.

If you break these rules, we may suspend or close your account. Where the breach is serious (for example sharing paid content or fraud), we won't refund payments for the period affected.`,
    },
    {
      id: "content",
      heading: "Our content",
      body: `The lessons, videos, quizzes, exams, text, designs and the SkillsAir name and logo belong to SkillsAir or the people who license them to us. Subscribing gives you a personal, non-transferable right to use them for your own learning while your access is active. Projects you create are yours.`,
    },
    {
      id: "imisi",
      heading: "Imisi, our AI assistant",
      body: `Imisi is an AI assistant. It's built to give accurate answers from our systems and Help Center, but it can make mistakes. Prices, payments and enrolments always follow what our checkout and your dashboard show. Refunds and account changes are decided by our team, and you can ask for a person at any time. How we handle your messages is in the [privacy notice](/privacy).`,
    },
    {
      id: "liability",
      heading: "Our responsibility to you",
      body: `- We provide SkillsAir with reasonable care and skill. Nothing in these terms limits your rights under the Federal Competition and Consumer Protection Act 2018 or any other law that protects consumers.
- We're not responsible for losses we couldn't reasonably foresee, for problems with your own device, internet connection or bank, or for events outside our reasonable control.
- Where the law allows, our total responsibility to you is limited to the amount you paid us in the 3 months before the problem arose. This doesn't apply to death or personal injury caused by our negligence, fraud, or anything else the law doesn't allow us to limit.`,
    },
    {
      id: "closing",
      heading: "Closing your account",
      body: `You can ask us to close your account at any time in the chat or at ${EMAIL}. We may close or suspend an account that breaks these terms, and we'll tell you why unless the law prevents it. Closing an account doesn't remove certificates already issued, unless they were obtained unfairly.`,
    },
    {
      id: "disputes",
      heading: "Complaints and disputes",
      body: `If something goes wrong, please tell us first in the chat or at ${EMAIL}: most problems are fixed quickly. If we can't agree, you can contact the Federal Competition and Consumer Protection Commission. These terms are governed by the laws of the Federal Republic of Nigeria, and the courts of Lagos State will deal with any dispute.`,
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      body: `We may update these terms, for example when we change the service or the law changes. We'll change the date at the top and, for changes that matter to you, tell you at least 14 days before they apply. If you don't agree, you can cancel before the change takes effect.`,
    },
  ],
};

export const refundPolicy: LegalDoc = {
  slug: "refunds",
  title: "Refund policy",
  updated: "2026-12-23",
  intro: `We want you to try SkillsAir properly, and to feel safe paying. This policy explains when you can get your money back, and what to do if a payment goes wrong.`,
  summary: [
    "Ask within 24 hours of paying, once you've completed at least one chapter or 5 lessons.",
    "Debited for a payment that failed? That's not a refund: it's fixed within 24 hours.",
    "Paid twice by mistake? We refund the extra payment.",
    "Cancelling a monthly plan stops future payments; it doesn't refund the month you've paid.",
    "Ask in the chat or by email, with your payment reference (it starts with SAS-).",
  ],
  sections: [
    {
      id: "programme-fee",
      heading: "Refunds of your programme fee",
      body: `You can ask for a refund of a programme payment if both of these are true:

1. you ask **within 24 hours** of making the payment; and
2. you've completed **at least one chapter, or at least 5 lessons**, of the programme, so you've genuinely tried it.

For example, if you pay at 10am on Monday and finish 5 lessons that day, you can ask for a refund until 10am on Tuesday.

If your refund is approved, your access to the programme ends, and so do the free courses that came with it.`,
    },
    {
      id: "how-to-ask",
      heading: "How to ask",
      body: `Chat with Imisi on this site, or email ${EMAIL}, and include:

- the email on your SkillsAir account;
- your payment reference (it starts with SAS-), or a screenshot of the receipt;
- the reason, if you're happy to tell us: it helps us improve.

A team member reviews every request on working days and tells you the outcome in the same chat or by email. Imisi can take your request, but it can't approve or refuse it.`,
    },
    {
      id: "how-paid",
      heading: "How you're paid back",
      body: `- **Card payments** are refunded to the same card through Paystack.
- **Bank transfer or OPay payments** are refunded to the account you paid from, or to an account in your name that you give us.

Once we've sent a refund, your bank may take a few working days to show it.`,
    },
    {
      id: "payment-problems",
      heading: "If a payment goes wrong",
      body: `- **Debited, but the payment failed:** banks usually reverse a failed payment automatically within 24 hours. If yours hasn't, send your reference to Imisi in the chat: it can check with Paystack straight away, and the team resolves anything else within 24 hours.
- **Paid, but no access:** send your reference to Imisi. If the payment went through, you'll be enrolled straight away.
- **Charged twice for the same month:** we refund the extra payment in full. This doesn't depend on the 24-hour rule.
- **Charged after you cancelled a card plan:** tell us and we'll refund that charge.`,
    },
    {
      id: "not-refundable",
      heading: "What isn't refundable",
      body: `- Programme payments outside the 24-hour window, or before you've completed one chapter or 5 lessons.
- Months you've already used, including when you cancel a monthly plan part-way through.
- The certificate fee (${CERT}) once your certificate has been issued.
- Payments for accounts closed because of a serious breach of our [terms](/terms), such as sharing paid content or fraud.

This policy doesn't affect your rights under the Federal Competition and Consumer Protection Act 2018, for example if a programme isn't as described.`,
    },
  ],
};

export const cookiePolicy: LegalDoc = {
  slug: "cookies",
  title: "Cookie policy",
  updated: "2026-12-23",
  intro: `Cookies are small files a website saves in your browser. This page lists the ones SkillsAir uses and what they do. Essential cookies keep the site working; measurement cookies load only if you choose "Accept" in our cookie banner.`,
  summary: [
    "Essential cookies keep you signed in, remember your application and run the chat.",
    "Measurement cookies (Google Analytics, Meta Pixel) load only if you accept them.",
    "You can change your choice at any time with the button below.",
  ],
  sections: [
    {
      id: "essential",
      heading: "Essential cookies",
      body: `These are needed for the site to work, so they don't need your consent.

| Cookie | What it does | How long |
| --- | --- | --- |
| sa_backend_access, sa_backend_refresh, sa_user_id | Keep you signed in securely | Until you close your browser, or 30 days if you tick "Remember me" |
| sa_persistent | Remembers that you ticked "Remember me" | 30 days |
| sa_lead | Lets you come back to your personal offer | 30 days |
| sa_consent | Remembers your cookie choice | 6 months |
| sa_attr | Remembers where you first came from (an advert or link), kept with your application | 90 days |
| sa_last | Remembers the most recent advert, link or site that brought you back, kept with your application, account and payment | 90 days |
| sa_ref | Remembers the ambassador who referred you | Up to 30 days |
| sa_vid | A random visitor number, used with sa_ref so referrals are counted once | 1 year |
| sa_exp | Which version of a page you see when we test an improvement | 90 days |
| cw_conversation, cw_user_* | Run the chat with Imisi and keep your chat history | Up to 1 year |`,
    },
    {
      id: "measurement",
      heading: "Measurement cookies (only if you accept)",
      body: `These help us understand which pages and adverts work, so we can improve SkillsAir. They load only after you choose "Accept".

| Provider | Cookies | What it does | How long |
| --- | --- | --- | --- |
| Google Analytics 4 | _ga, _ga_* | Counts visits and how the site is used | Up to 2 years |
| Meta Pixel | _fbp | Measures our adverts on Facebook and Instagram | 3 months |

Google and Meta process this data under their own privacy policies.`,
    },
    {
      id: "storage",
      heading: "Other storage in your browser",
      body: `The site also saves a few small settings in your browser's storage, not as cookies: for example your video player settings, whether you've dismissed a notice or the "install the app" prompt, and whether you've already seen a message from Imisi during this visit. They stay on your device.`,
    },
    {
      id: "choices",
      heading: "Changing your choice",
      body: `Use the **Change cookie settings** button on this page to see the cookie banner again and choose. You can also clear this site's cookies in your browser settings. Blocking essential cookies may stop you signing in or using the chat.

Questions? Email ${EMAIL}, or see our [privacy notice](/privacy).`,
    },
  ],
};

export const legalDocs: Record<LegalDoc["slug"], LegalDoc> = {
  privacy: privacyNotice,
  terms: termsOfService,
  refunds: refundPolicy,
  cookies: cookiePolicy,
};
