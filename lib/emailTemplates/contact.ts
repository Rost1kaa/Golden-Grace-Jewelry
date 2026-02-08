import { escapeHtml, renderEmailShell } from "@/lib/emailTemplates/base";

type ContactEmailInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export function getContactEmailTemplate(input: ContactEmailInput) {
  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safeSubject = escapeHtml(input.subject);
  const safeMessage = escapeHtml(input.message).replace(/\n/g, "<br/>");

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#2b2b2b;">
      New message from your website contact form.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin:0 0 14px 0;">
      <tr>
        <td style="padding:6px 0;color:#666666;width:100px;">Name</td>
        <td style="padding:6px 0;color:#111111;font-weight:600;">${safeName}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#666666;">Email</td>
        <td style="padding:6px 0;color:#111111;font-weight:600;">${safeEmail}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#666666;">Subject</td>
        <td style="padding:6px 0;color:#111111;font-weight:600;">${safeSubject}</td>
      </tr>
    </table>
    <div style="padding:14px;border:1px solid #ececec;background:#fffdf7;border-radius:10px;color:#222222;font-size:14px;line-height:1.65;">
      ${safeMessage}
    </div>
  `;

  return {
    subject: `[Contact] ${input.subject}`,
    html: renderEmailShell({
      preheader: `[Contact] ${input.subject}`,
      title: "Contact Inquiry",
      bodyHtml,
    }),
  };
}
