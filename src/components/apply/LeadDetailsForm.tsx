"use client";

import { useId, useState } from "react";
import { ConsentNotice, PrivacyNote } from "@/components/marketing/ConsentCheckbox";
import { EMAIL_ERROR, PHONE_ERROR, isValidEmail, normalizePhone } from "@/lib/phone";
import { suggestEmail } from "@/lib/email-typos";
import { MARKETING_CONSENT_TEXT, site } from "@/content/site";

export interface LeadDetails {
  firstName: string;
  phone: string;
  email: string;
  marketingConsent: boolean;
  message?: string;
  /** YYYY-MM-DD, asked on the Apply form only. */
  dateOfBirth?: string;
  /** Asked on the Apply form only. */
  gender?: "" | "male" | "female";
}

export interface LeadCaptureResult {
  leadId: number;
  hasAccount: boolean;
  /** Set for quiz leads: the saved result's public id (/quiz/result/<id>). */
  resultId?: string;
}

interface LeadDetailsFormProps {
  source: "apply" | "quiz" | "curriculum_request" | "contact" | "employer";
  submitLabel: string;
  initial?: Partial<LeadDetails>;
  school?: string;
  programme?: string;
  withMessage?: boolean;
  messageLabel?: string;
  onSuccess: (result: LeadCaptureResult, details: LeadDetails) => void;
  onChange?: (details: LeadDetails) => void;
  /** Put the cursor in the email field (after "use a different email"). */
  focusEmail?: boolean;
  /** Extra fields sent with the lead (the Career Match quiz sends its answer ids). */
  extra?: Record<string, unknown>;
  /** Ask for date of birth and gender (the Apply form). */
  withDateOfBirth?: boolean;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** Same range the backend accepts; ages outside it are almost always a wrong year. */
const DOB_MIN_AGE = 10;
const DOB_MAX_AGE = 100;
const DOB_REQUIRED = "Tell us your date of birth.";
const DOB_INVALID = "That date doesn't look right. Check the day, month and year.";

interface DobParts {
  day: string;
  month: string;
  year: string;
}

function splitDob(value?: string): DobParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  return match ? { year: match[1], month: String(Number(match[2])), day: String(Number(match[3])) } : { day: "", month: "", year: "" };
}

/** YYYY-MM-DD for a real calendar date, or "" if the parts don't make one. */
function joinDob(parts: DobParts): string {
  const [year, month, day] = [Number(parts.year), Number(parts.month), Number(parts.day)];
  if (!year || !month || !day) return "";
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return `${parts.year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function ageOn(dateOfBirth: string, today = new Date()): number {
  const [year, month, day] = dateOfBirth.split("-").map(Number);
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age -= 1;
  return age;
}

const SERVER_ERROR = `Something went wrong on our side. Your details are safe. Tap Continue again, or chat with ${site.advisor.name} (bottom right).`;

/** First name, WhatsApp number and email, with optional consent. Saves the lead immediately. */
export function LeadDetailsForm({
  source,
  submitLabel,
  initial,
  school,
  programme,
  withMessage = false,
  messageLabel = "How can we help?",
  onSuccess,
  onChange,
  focusEmail = false,
  extra,
  withDateOfBirth = false,
}: LeadDetailsFormProps) {
  const id = useId();
  const [details, setDetails] = useState<LeadDetails>({
    firstName: initial?.firstName ?? "",
    phone: initial?.phone ?? "",
    email: initial?.email ?? "",
    marketingConsent: initial?.marketingConsent ?? false,
    message: initial?.message ?? "",
    dateOfBirth: initial?.dateOfBirth ?? "",
    gender: initial?.gender ?? "",
  });
  const [dob, setDob] = useState<DobParts>(() => splitDob(initial?.dateOfBirth));
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: DOB_MAX_AGE - DOB_MIN_AGE + 1 }, (_, index) => String(thisYear - DOB_MIN_AGE - index));
  const [errors, setErrors] = useState<Partial<Record<keyof LeadDetails, string>>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [website, setWebsite] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const emailSuggestion = emailTouched ? suggestEmail(details.email) : null;

  const update = (patch: Partial<LeadDetails>) => {
    const next = { ...details, ...patch };
    setDetails(next);
    onChange?.(next);
  };

  const validate = (field: keyof LeadDetails, value: string): string => {
    if (field === "firstName") return value.trim() ? "" : "Tell us your first name.";
    if (field === "phone") return normalizePhone(value) ? "" : PHONE_ERROR;
    if (field === "email") return isValidEmail(value) ? "" : EMAIL_ERROR;
    if (field === "message" && withMessage) return value.trim() ? "" : "Tell us a little about what you need.";
    if (field === "gender" && withDateOfBirth) return value ? "" : "Choose Male or Female.";
    if (field === "dateOfBirth" && withDateOfBirth) {
      if (!dob.day || !dob.month || !dob.year) return DOB_REQUIRED;
      if (!value) return DOB_INVALID;
      const age = ageOn(value);
      return age >= DOB_MIN_AGE && age <= DOB_MAX_AGE ? "" : DOB_INVALID;
    }
    return "";
  };

  const onBlur = (field: keyof LeadDetails) => () => {
    const value = String(details[field] ?? "");
    if (!value) return;
    setErrors((current) => ({ ...current, [field]: validate(field, value) }));
  };

  const updateDob = (patch: Partial<DobParts>) => {
    const parts = { ...dob, ...patch };
    setDob(parts);
    update({ dateOfBirth: joinDob(parts) });
    // Once all three are picked, check straight away; until then, clear any old message.
    if (parts.day && parts.month && parts.year) {
      const value = joinDob(parts);
      const age = value ? ageOn(value) : -1;
      setErrors((current) => ({ ...current, dateOfBirth: value && age >= DOB_MIN_AGE && age <= DOB_MAX_AGE ? "" : DOB_INVALID }));
    } else if (errors.dateOfBirth) {
      setErrors((current) => ({ ...current, dateOfBirth: "" }));
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const fields: Array<keyof LeadDetails> = [
      "firstName",
      "phone",
      "email",
      ...(withDateOfBirth ? (["dateOfBirth", "gender"] as const) : []),
      ...(withMessage ? (["message"] as const) : []),
    ];
    const nextErrors: Partial<Record<keyof LeadDetails, string>> = {};
    for (const field of fields) {
      const message = validate(field, String(details[field] ?? ""));
      if (message) nextErrors[field] = message;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`${id}-${first === "dateOfBirth" ? "dob-day" : first === "gender" ? "gender-male" : first}`)?.focus();
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: details.firstName.trim(),
          phone: normalizePhone(details.phone),
          email: details.email.trim(),
          marketingConsent: details.marketingConsent,
          marketingConsentText: details.marketingConsent ? MARKETING_CONSENT_TEXT : undefined,
          message: withMessage ? details.message : undefined,
          dateOfBirth: withDateOfBirth ? details.dateOfBirth : undefined,
          gender: withDateOfBirth ? details.gender : undefined,
          source,
          school,
          programme,
          website,
          ...extra,
        }),
      });
      const result = (await response.json().catch(() => ({}))) as Partial<LeadCaptureResult> & { message?: string; fields?: Record<string, string> };
      if (!response.ok) {
        if (result.fields?.phone) setErrors((current) => ({ ...current, phone: PHONE_ERROR }));
        if (result.fields?.dateOfBirth) setErrors((current) => ({ ...current, dateOfBirth: DOB_INVALID }));
        if (result.fields?.gender) setErrors((current) => ({ ...current, gender: "Choose Male or Female." }));
        setFormError(
          response.status === 429
            ? "Too many attempts. Please wait a few minutes and try again."
            : result.fields?.phone || result.fields?.dateOfBirth || result.fields?.gender
              ? ""
              : result.fields?.quiz
                ? "Some quiz answers weren't recognised. Please retake the quiz."
                : SERVER_ERROR,
        );
        return;
      }
      onSuccess(
        { leadId: Number(result.leadId ?? 0), hasAccount: Boolean(result.hasAccount), ...(typeof result.resultId === "string" ? { resultId: result.resultId } : {}) },
        details,
      );
    } catch {
      setFormError(SERVER_ERROR);
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass = (field: keyof LeadDetails) =>
    `w-full min-h-12 rounded-xl border bg-white px-4 py-3 text-base text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-800/30 ${
      errors[field] ? "border-error" : "border-neutral-300 focus:border-primary-800"
    }`;

  const errorText = (field: keyof LeadDetails) =>
    errors[field] ? (
      <p id={`${id}-${field}-error`} className="mt-1.5 text-sm text-error-dark">
        {errors[field]}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {formError && (
        <div role="alert" className="rounded-xl border border-error/30 bg-error-light p-3.5 text-sm text-error-dark">
          {formError}
        </div>
      )}
      <div>
        <label htmlFor={`${id}-firstName`} className="label">First name</label>
        <input
          id={`${id}-firstName`}
          className={fieldClass("firstName")}
          placeholder="e.g. Tobi"
          autoComplete="given-name"
          value={details.firstName}
          onChange={(event) => update({ firstName: event.target.value })}
          onBlur={onBlur("firstName")}
          aria-invalid={Boolean(errors.firstName)}
          aria-describedby={errors.firstName ? `${id}-firstName-error` : undefined}
        />
        {errorText("firstName")}
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className="label">WhatsApp number</label>
        <input
          id={`${id}-phone`}
          className={fieldClass("phone")}
          placeholder="0818 000 0000"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={details.phone}
          onChange={(event) => update({ phone: event.target.value })}
          onBlur={onBlur("phone")}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={`${id}-phone-help${errors.phone ? ` ${id}-phone-error` : ""}`}
        />
        <p id={`${id}-phone-help`} className="mt-1.5 text-sm text-neutral-500">
          {site.advisor.name} will send your {source === "contact" || source === "employer" ? "reply" : "offer"} here. No spam, ever.
        </p>
        {errorText("phone")}
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="label">Email</label>
        <input
          id={`${id}-email`}
          className={fieldClass("email")}
          placeholder="you@example.com"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus={focusEmail}
          value={details.email}
          onChange={(event) => update({ email: event.target.value })}
          onBlur={() => {
            setEmailTouched(true);
            onBlur("email")();
          }}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={[errors.email ? `${id}-email-error` : "", emailSuggestion ? `${id}-email-hint` : ""].filter(Boolean).join(" ") || undefined}
        />
        {emailSuggestion && (
          <p id={`${id}-email-hint`} className="mt-1.5 text-sm text-neutral-700" role="status">
            Did you mean{" "}
            <button
              type="button"
              onClick={() => update({ email: emailSuggestion })}
              className="font-semibold text-primary-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800"
            >
              {emailSuggestion}
            </button>
            ?
          </p>
        )}
        {errorText("email")}
      </div>
      {withDateOfBirth && (
        <fieldset aria-describedby={`${id}-dob-help${errors.dateOfBirth ? ` ${id}-dateOfBirth-error` : ""}`}>
          <legend className="label">Date of birth</legend>
          <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
            <select
              id={`${id}-dob-day`}
              aria-label="Day"
              className={`${fieldClass("dateOfBirth")} ${dob.day ? "" : "text-neutral-400"}`}
              autoComplete="bday-day"
              value={dob.day}
              onChange={(event) => updateDob({ day: event.target.value })}
              aria-invalid={Boolean(errors.dateOfBirth)}
            >
              <option value="">Day</option>
              {Array.from({ length: 31 }, (_, index) => String(index + 1)).map((day) => (
                <option key={day} value={day} className="text-neutral-900">{day}</option>
              ))}
            </select>
            <select
              aria-label="Month"
              className={`${fieldClass("dateOfBirth")} ${dob.month ? "" : "text-neutral-400"}`}
              autoComplete="bday-month"
              value={dob.month}
              onChange={(event) => updateDob({ month: event.target.value })}
              aria-invalid={Boolean(errors.dateOfBirth)}
            >
              <option value="">Month</option>
              {MONTHS.map((name, index) => (
                <option key={name} value={String(index + 1)} className="text-neutral-900">{name}</option>
              ))}
            </select>
            <select
              aria-label="Year"
              className={`${fieldClass("dateOfBirth")} ${dob.year ? "" : "text-neutral-400"}`}
              autoComplete="bday-year"
              value={dob.year}
              onChange={(event) => updateDob({ year: event.target.value })}
              aria-invalid={Boolean(errors.dateOfBirth)}
            >
              <option value="">Year</option>
              {years.map((year) => (
                <option key={year} value={year} className="text-neutral-900">{year}</option>
              ))}
            </select>
          </div>
          <p id={`${id}-dob-help`} className="mt-1.5 text-sm text-neutral-500">
            Your age won&apos;t affect whether you qualify.
          </p>
          {errorText("dateOfBirth")}
        </fieldset>
      )}
      {withDateOfBirth && (
        <fieldset aria-describedby={errors.gender ? `${id}-gender-error` : undefined}>
          <legend className="label">Gender</legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-invalid={Boolean(errors.gender)}>
            {(["male", "female"] as const).map((value) => {
              const checked = details.gender === value;
              return (
                <label
                  key={value}
                  htmlFor={`${id}-gender-${value}`}
                  className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-base font-medium transition-colors focus-within:ring-2 focus-within:ring-primary-800/30 ${
                    checked
                      ? "border-primary-800 bg-primary-50 text-primary-900"
                      : errors.gender
                        ? "border-error bg-white text-neutral-900"
                        : "border-neutral-300 bg-white text-neutral-900"
                  }`}
                >
                  <input
                    id={`${id}-gender-${value}`}
                    type="radio"
                    name={`${id}-gender`}
                    value={value}
                    checked={checked}
                    onChange={() => {
                      update({ gender: value });
                      if (errors.gender) setErrors((current) => ({ ...current, gender: "" }));
                    }}
                    className="h-5 w-5 accent-primary-800"
                  />
                  {value === "male" ? "Male" : "Female"}
                </label>
              );
            })}
          </div>
          {errorText("gender")}
        </fieldset>
      )}
      {withMessage && (
        <div>
          <label htmlFor={`${id}-message`} className="label">{messageLabel}</label>
          <textarea
            id={`${id}-message`}
            className={`${fieldClass("message")} min-h-28`}
            value={details.message}
            onChange={(event) => update({ message: event.target.value })}
            onBlur={onBlur("message")}
            maxLength={2000}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? `${id}-message-error` : undefined}
          />
          {errorText("message")}
        </div>
      )}
      {/* Honeypot for bots; hidden from people and assistive technology. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
      </div>
      <ConsentNotice />
      <button
        type="submit"
        disabled={submitting}
        className="flex min-h-12 w-full items-center justify-center rounded-xl bg-accent-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-700 focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {submitting ? "Saving…" : submitLabel}
      </button>
      <PrivacyNote />
    </form>
  );
}
