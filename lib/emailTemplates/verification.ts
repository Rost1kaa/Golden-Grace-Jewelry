import { escapeHtml, renderEmailShell, type EmailLocale } from "@/lib/emailTemplates/base";

export function getVerificationEmailTemplate(locale: EmailLocale, code: string) {
  const subject =
    locale === "ka"
      ? "Golden Grace – ვერიფიკაციის კოდი"
      : "Your Golden Grace verification code";

  const title =
    locale === "ka" ? "დაადასტურე შენი ელფოსტა" : "Verify your email address";

  const intro =
    locale === "ka"
      ? "გამოიყენე ეს 6-ნიშნა კოდი Golden Grace ანგარიშის დასადასტურებლად:"
      : "Use this 6-digit code to verify your Golden Grace account:";

  const expires =
    locale === "ka" ? "კოდი იწურება 10 წუთში." : "Expires in 10 minutes.";

  const safetyNote =
    locale === "ka"
      ? "თუ ეს მოთხოვნა შენ არ გამოგიგზავნია, უბრალოდ დააიგნორე ეს წერილი."
      : "If you did not request this, you can safely ignore this email.";

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#2b2b2b;">${escapeHtml(intro)}</p>
    <p style="margin:0 0 16px 0;padding:14px 16px;border:1px dashed #C9A24A;background:#fffaf0;border-radius:12px;text-align:center;font-size:36px;line-height:1;font-weight:700;letter-spacing:0.3em;color:#111111;">${escapeHtml(
      code,
    )}</p>
    <p style="margin:0 0 8px 0;font-size:14px;line-height:1.6;color:#343434;">${escapeHtml(expires)}</p>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#666666;">${escapeHtml(safetyNote)}</p>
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
