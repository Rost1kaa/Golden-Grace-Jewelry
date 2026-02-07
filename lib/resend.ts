import { Resend } from "resend";

import {
  getContactEmailTemplate,
  getPasswordResetEmailTemplate,
  getVerificationEmailTemplate,
  type EmailLocale,
} from "@/lib/email-templates";
import { env } from "@/lib/env";

let resendClient: Resend | undefined;

export function getResend() {
  if (!resendClient) {
    const apiKey = env.RESEND_API_KEY.trim();
    if (!apiKey) {
      throw new Error("RESEND_API_KEY_MISSING");
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

type ContactEmailInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const EMAIL_ADDRESS_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmailAddress(value: string) {
  return value.replace(/\s+/g, "").trim();
}

function requireValidEmailAddress(value: string, errorCode: string) {
  const normalized = normalizeEmailAddress(value);
  if (!normalized || !EMAIL_ADDRESS_PATTERN.test(normalized)) {
    throw new Error(errorCode);
  }
  return normalized;
}

function getFromEmail() {
  const fromEmail = normalizeEmailAddress(env.RESEND_FROM_EMAIL);
  if (!fromEmail) {
    throw new Error("RESEND_FROM_EMAIL_MISSING");
  }
  return requireValidEmailAddress(fromEmail, "RESEND_FROM_EMAIL_INVALID");
}

function logResendError(context: string, error: unknown) {
  if (error && typeof error === "object") {
    const errorDetails = error as {
      name?: string;
      message?: string;
      statusCode?: number;
      status?: number;
    };
    console.error(`[Resend] ${context} failed`, {
      status: errorDetails.statusCode ?? errorDetails.status,
      name: errorDetails.name,
      message: errorDetails.message,
      raw: error,
    });
    return;
  }

  console.error(`[Resend] ${context} failed`, error);
}

async function sendWithResend(
  context: string,
  payload: Parameters<Resend["emails"]["send"]>[0],
) {
  try {
    const result = await getResend().emails.send(payload);
    if (result.error) {
      logResendError(context, result.error);
      throw new Error("RESEND_SEND_FAILED");
    }
    return result.data;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "RESEND_API_KEY_MISSING" ||
        error.message === "RESEND_FROM_EMAIL_MISSING" ||
        error.message === "RESEND_FROM_EMAIL_INVALID")
    ) {
      throw new Error("RESEND_NOT_CONFIGURED");
    }

    if (error instanceof Error && error.message === "RESEND_SEND_FAILED") {
      throw error;
    }

    logResendError(context, error);
    throw new Error("RESEND_SEND_FAILED");
  }
}

export async function sendVerificationEmail(
  email: string,
  code: string,
  locale: EmailLocale = "en",
) {
  const template = getVerificationEmailTemplate(locale, code);
  await sendWithResend("verification email", {
    from: getFromEmail(),
    to: requireValidEmailAddress(email, "RESEND_TO_EMAIL_INVALID"),
    subject: template.subject,
    html: template.html,
  });
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string,
  locale: EmailLocale = "en",
) {
  const template = getPasswordResetEmailTemplate(locale, resetUrl);
  await sendWithResend("password reset email", {
    from: getFromEmail(),
    to: requireValidEmailAddress(email, "RESEND_TO_EMAIL_INVALID"),
    subject: template.subject,
    html: template.html,
  });
}

export async function sendContactEmail(input: ContactEmailInput) {
  const template = getContactEmailTemplate(input);
  const from = getFromEmail();
  const adminRecipient = env.CONTACT_EMAIL.trim()
    ? requireValidEmailAddress(env.CONTACT_EMAIL, "CONTACT_EMAIL_INVALID")
    : from;
  const replyTo = requireValidEmailAddress(input.email, "CONTACT_REPLY_TO_INVALID");

  await sendWithResend("contact email", {
    from,
    to: adminRecipient,
    replyTo,
    subject: `[Contact] ${input.subject}`,
    html: template.html,
  });
}
