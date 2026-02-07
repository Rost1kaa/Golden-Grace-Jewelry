export type EmailLocale = "en" | "ka";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderShell(title: string, body: string) {
  return `
    <div style="margin:0;padding:24px;background:#f6f4ef;font-family:Arial,Helvetica,sans-serif;color:#181512;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e8e2d7;border-radius:14px;overflow:hidden;">
        <div style="padding:20px 24px;background:#111111;color:#d4af37;">
          <h1 style="margin:0;font-size:22px;font-weight:700;letter-spacing:0.04em;">Golden Grace</h1>
        </div>
        <div style="padding:24px;">
          <h2 style="margin:0 0 16px 0;font-size:20px;color:#111111;">${title}</h2>
          ${body}
        </div>
      </div>
    </div>
  `;
}

export function getVerificationEmailTemplate(locale: EmailLocale, code: string) {
  const subject = locale === "ka" ? "Golden Grace - ვერიფიკაციის კოდი" : "Your Golden Grace verification code";

  const title = locale === "ka" ? "ელფოსტის დადასტურება" : "Verify your email address";

  const body =
    locale === "ka"
      ? `
        <p style="margin:0 0 14px 0;line-height:1.55;">გამოიყენე ეს კოდი Golden Grace ანგარიშის დასადასტურებლად:</p>
        <p style="margin:0 0 14px 0;font-size:34px;font-weight:700;letter-spacing:0.18em;color:#111111;">${escapeHtml(code)}</p>
        <p style="margin:0 0 10px 0;line-height:1.55;">კოდი მოქმედებს 10 წუთის განმავლობაში.</p>
        <p style="margin:0;color:#6b6254;line-height:1.55;">თუ ეს მოთხოვნა შენ არ გამოგიგზავნია, უბრალოდ დააიგნორე ეს წერილი.</p>
      `
      : `
        <p style="margin:0 0 14px 0;line-height:1.55;">Use this code to verify your Golden Grace account:</p>
        <p style="margin:0 0 14px 0;font-size:34px;font-weight:700;letter-spacing:0.18em;color:#111111;">${escapeHtml(code)}</p>
        <p style="margin:0 0 10px 0;line-height:1.55;">This code expires in 10 minutes.</p>
        <p style="margin:0;color:#6b6254;line-height:1.55;">If you did not request this, you can safely ignore this email.</p>
      `;

  return {
    subject,
    html: renderShell(title, body),
  };
}

export function getPasswordResetEmailTemplate(locale: EmailLocale, resetUrl: string) {
  const subject = locale === "ka" ? "Golden Grace - პაროლის აღდგენა" : "Reset your Golden Grace password";

  const title = locale === "ka" ? "პაროლის აღდგენა" : "Reset your password";

  const ctaLabel = locale === "ka" ? "პაროლის აღდგენა" : "Reset password";

  const body =
    locale === "ka"
      ? `
        <p style="margin:0 0 16px 0;line-height:1.55;">პაროლის შესაცვლელად გამოიყენე ქვემოთ მოცემული ღილაკი.</p>
        <p style="margin:0 0 18px 0;">
          <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:12px 18px;border-radius:999px;background:#111111;color:#ffffff;text-decoration:none;font-weight:600;">${ctaLabel}</a>
        </p>
        <p style="margin:0 0 10px 0;line-height:1.55;">ბმული მოქმედებს 30 წუთის განმავლობაში.</p>
        <p style="margin:0;color:#6b6254;line-height:1.55;">თუ ეს მოთხოვნა შენ არ გამოგიგზავნია, უბრალოდ დააიგნორე ეს წერილი.</p>
      `
      : `
        <p style="margin:0 0 16px 0;line-height:1.55;">Use the button below to reset your password.</p>
        <p style="margin:0 0 18px 0;">
          <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:12px 18px;border-radius:999px;background:#111111;color:#ffffff;text-decoration:none;font-weight:600;">${ctaLabel}</a>
        </p>
        <p style="margin:0 0 10px 0;line-height:1.55;">This link expires in 30 minutes.</p>
        <p style="margin:0;color:#6b6254;line-height:1.55;">If you did not request this, you can safely ignore this email.</p>
      `;

  return {
    subject,
    html: renderShell(title, body),
  };
}

export function getContactEmailTemplate(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safeSubject = escapeHtml(input.subject);
  const safeMessage = escapeHtml(input.message).replace(/\n/g, "<br/>");

  const body = `
    <p style="margin:0 0 14px 0;line-height:1.55;">New message from the contact form.</p>
    <table style="width:100%;border-collapse:collapse;margin:0 0 14px 0;">
      <tr>
        <td style="padding:6px 0;color:#6b6254;width:120px;">Name</td>
        <td style="padding:6px 0;font-weight:600;">${safeName}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#6b6254;">Email</td>
        <td style="padding:6px 0;font-weight:600;">${safeEmail}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#6b6254;">Subject</td>
        <td style="padding:6px 0;font-weight:600;">${safeSubject}</td>
      </tr>
    </table>
    <div style="margin-top:10px;border:1px solid #e8e2d7;border-radius:10px;padding:12px;background:#faf8f3;line-height:1.6;">
      ${safeMessage}
    </div>
  `;

  return {
    subject: `[Contact] ${input.subject}`,
    html: renderShell("Contact Inquiry", body),
  };
}
