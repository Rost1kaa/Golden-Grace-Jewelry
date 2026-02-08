import { escapeHtml, renderEmailButton, renderEmailShell, type EmailLocale } from "@/lib/emailTemplates/base";

export function getPasswordResetEmailTemplate(locale: EmailLocale, resetUrl: string) {
  const subject =
    locale === "ka"
      ? "Golden Grace – პაროლის აღდგენა"
      : "Reset your Golden Grace password";

  const title = locale === "ka" ? "პაროლის აღდგენა" : "Reset your password";

  const intro =
    locale === "ka"
      ? "პაროლის შესაცვლელად გამოიყენე ქვემოთ მოცემული ღილაკი."
      : "Use the button below to reset your password.";

  const buttonLabel = locale === "ka" ? "პაროლის აღდგენა" : "Reset Password";

  const expires =
    locale === "ka"
      ? "ბმული ვალიდურია 30 წუთის განმავლობაში."
      : "This link expires in 30 minutes.";

  const safetyNote =
    locale === "ka"
      ? "თუ ეს მოთხოვნა შენ არ გამოგიგზავნია, წერილი დააიგნორე."
      : "If you did not request this, you can safely ignore this email.";

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#2b2b2b;">${escapeHtml(intro)}</p>
    <p style="margin:0 0 16px 0;">${renderEmailButton(buttonLabel, resetUrl)}</p>
    <p style="margin:0 0 8px 0;font-size:14px;line-height:1.6;color:#343434;">${escapeHtml(expires)}</p>
    <p style="margin:0 0 10px 0;font-size:13px;line-height:1.6;color:#666666;">${escapeHtml(
      safetyNote,
    )}</p>
    <p style="margin:0;font-size:12px;line-height:1.6;color:#888888;">
      ${escapeHtml(resetUrl)}
    </p>
  `;

  return {
    subject,
    html: renderEmailShell({
      preheader: subject,
      title,
      bodyHtml,
    }),
  };
}
