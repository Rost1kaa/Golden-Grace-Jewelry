export type EmailLocale = "en" | "ka";

const BRAND_GOLD = "#C9A24A";

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type EmailShellInput = {
  preheader?: string;
  title: string;
  bodyHtml: string;
};

export function renderEmailButton(label: string, href: string) {
  return `<a href="${escapeHtml(
    href,
  )}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:${BRAND_GOLD};color:#111111;font-weight:700;text-decoration:none;font-size:14px;letter-spacing:0.01em;">${escapeHtml(
    label,
  )}</a>`;
}

export function renderEmailShell({ preheader, title, bodyHtml }: EmailShellInput) {
  const safePreheader = preheader ? escapeHtml(preheader) : "";

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f8f8f8;color:#111111;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${safePreheader}</div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f8f8f8;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px;background:#ffffff;border:1px solid #ececec;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:20px 28px;background:#111111;border-bottom:3px solid ${BRAND_GOLD};">
                <div style="font-size:23px;font-weight:700;letter-spacing:0.08em;color:${BRAND_GOLD};text-transform:uppercase;">Golden Grace</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 16px 0;color:#111111;font-size:24px;line-height:1.2;">${escapeHtml(
                  title,
                )}</h1>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background:#fafafa;border-top:1px solid #ececec;">
                <p style="margin:0;font-size:12px;color:#6b6b6b;line-height:1.5;">
                  Golden Grace - Crafted with timeless elegance.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
