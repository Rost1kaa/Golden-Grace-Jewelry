import nodemailer, { type Transporter } from "nodemailer";
import type { Order, OrderItem } from "@prisma/client";

import {
  getContactEmailTemplate,
  getPasswordResetEmailTemplate,
  getVerificationEmailTemplate,
  getWelcomeEmailTemplate,
  type EmailLocale,
} from "@/lib/emailTemplates";
import { env } from "@/lib/env";
import { formatCurrency } from "@/lib/pricing";

type SendMailInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

type ContactEmailInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type OrderWithItems = Order & {
  orderItems: OrderItem[];
};

const EMAIL_ADDRESS_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let transport: Transporter | undefined;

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

function extractEmailAddress(value: string) {
  const trimmed = value.trim();
  const match = trimmed.match(/<([^>]+)>/);
  return match?.[1]?.trim() ?? trimmed;
}

function getSmtpPort() {
  const port = Number(env.SMTP_PORT || "587");
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("SMTP_PORT_INVALID");
  }
  return port;
}

function getSmtpFrom() {
  const from = env.SMTP_FROM.trim();
  if (!from) {
    throw new Error("SMTP_FROM_MISSING");
  }

  const fromEmail = extractEmailAddress(from);
  if (!EMAIL_ADDRESS_PATTERN.test(fromEmail)) {
    const fallback = normalizeEmailAddress(env.SMTP_USER);
    if (EMAIL_ADDRESS_PATTERN.test(fallback)) {
      return fallback;
    }
    throw new Error("SMTP_FROM_INVALID");
  }

  return from;
}

function getContactDestination() {
  const configured = env.CONTACT_EMAIL.trim();
  if (configured) {
    return requireValidEmailAddress(configured, "CONTACT_EMAIL_INVALID");
  }

  const fromAddress = extractEmailAddress(getSmtpFrom());
  if (EMAIL_ADDRESS_PATTERN.test(fromAddress)) {
    return fromAddress;
  }

  return requireValidEmailAddress(env.SMTP_USER, "CONTACT_EMAIL_INVALID");
}

function getTransport() {
  if (!transport) {
    const host = env.SMTP_HOST.trim();
    const user = env.SMTP_USER.trim();
    const pass = env.SMTP_PASS;

    if (!host || !user || !pass) {
      throw new Error("SMTP_NOT_CONFIGURED");
    }

    const port = getSmtpPort();

    transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
  }

  return transport;
}

export function isMailerConfigured() {
  try {
    getTransport();
    getSmtpFrom();
    return true;
  } catch {
    return false;
  }
}

export async function sendMail({ to, subject, html, replyTo }: SendMailInput) {
  try {
    const smtpFrom = getSmtpFrom();

    const mail = {
      from: smtpFrom,
      to: requireValidEmailAddress(to, "MAIL_TO_EMAIL_INVALID"),
      subject,
      html,
      replyTo: replyTo
        ? requireValidEmailAddress(replyTo, "MAIL_REPLY_TO_INVALID")
        : undefined,
    };

    const result = await getTransport().sendMail(mail);
    return result.messageId;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "SMTP_NOT_CONFIGURED" ||
        error.message === "SMTP_PORT_INVALID" ||
        error.message === "SMTP_FROM_MISSING" ||
        error.message === "SMTP_FROM_INVALID")
    ) {
      throw new Error("MAIL_NOT_CONFIGURED");
    }

    if (
      error instanceof Error &&
      (error.message === "MAIL_TO_EMAIL_INVALID" || error.message === "MAIL_REPLY_TO_INVALID")
    ) {
      throw error;
    }

    console.error("SMTP send failed", error);
    throw new Error("MAIL_SEND_FAILED");
  }
}

export async function sendVerificationEmail(
  email: string,
  code: string,
  locale: EmailLocale = "en",
) {
  const template = getVerificationEmailTemplate(locale, code);

  await sendMail({
    to: email,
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

  await sendMail({
    to: email,
    subject: template.subject,
    html: template.html,
  });
}

export async function sendWelcomeEmail(
  email: string,
  accountUrl: string,
  locale: EmailLocale = "en",
) {
  const template = getWelcomeEmailTemplate(locale, accountUrl);

  await sendMail({
    to: email,
    subject: template.subject,
    html: template.html,
  });
}

export async function sendContactEmail(input: ContactEmailInput) {
  const template = getContactEmailTemplate(input);
  const destination = getContactDestination();

  await sendMail({
    to: destination,
    subject: template.subject,
    html: template.html,
    replyTo: input.email,
  });
}

function renderItems(order: OrderWithItems) {
  return order.orderItems
    .map((item) => {
      return `<li>${item.productNameEn} x ${item.quantity} - ${formatCurrency(
        item.unitPriceCents * item.quantity,
        item.currency,
      )}</li>`;
    })
    .join("");
}

export async function sendOrderConfirmationEmail(order: OrderWithItems) {
  if (!isMailerConfigured()) {
    return;
  }

  await sendMail({
    to: order.customerEmail,
    subject: `Golden Grace order confirmed: ${order.id}`,
    html: `<h1>Golden Grace: Order confirmed</h1><p>Thank you for your purchase.</p><ul>${renderItems(
      order,
    )}</ul><p>Total: ${formatCurrency(order.totalCents, order.currency)}</p>`,
  });
}

export async function sendOrderCancelledEmail(order: OrderWithItems) {
  if (!isMailerConfigured()) {
    return;
  }

  await sendMail({
    to: order.customerEmail,
    subject: `Golden Grace order cancelled: ${order.id}`,
    html: `<h1>Golden Grace: Order cancelled</h1><p>Your payment will be refunded because stock changed before fulfillment.</p><ul>${renderItems(
      order,
    )}</ul><p>Support: Golden Grace</p>`,
  });
}
