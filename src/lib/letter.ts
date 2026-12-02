/** Shared sign-off for letter-style emails from the program director (announcements, weekly reminders). */
const SITE = "https://apexacademy.gg";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const SIGNATURE_NAME = "Gary Meskell";
export const SIGNATURE_TITLE = "Program Director, Apex Academy";

/** "Best regards," then the logo beside Gary's name, title and links, under a green rule. */
export const signatureHtml = () => `
  <p style="margin:28px 0 0;font-family:${FONT};font-size:15px;line-height:1.5;color:#1f2328">Best regards,</p>
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:18px;border-top:2px solid #17FC13"><tr>
    <td style="vertical-align:middle;padding:18px 18px 0 0"><a href="${SITE}"><img src="${SITE}/logos/decal-lg.6fc83d.png" width="120" alt="Apex Academy" style="display:block;width:120px;height:auto;border:0"></a></td>
    <td style="vertical-align:middle;padding:18px 0 0 18px;border-left:1px solid #e5e7eb">
      <p style="margin:0;font-family:${FONT};font-size:16px;line-height:1.4;font-weight:700;color:#000">${SIGNATURE_NAME}</p>
      <p style="margin:2px 0 0;font-family:${FONT};font-size:13px;line-height:1.5;color:#6e7781">${SIGNATURE_TITLE}</p>
      <p style="margin:6px 0 0;font-family:${FONT};font-size:13px;line-height:1.5"><a href="${SITE}" style="color:#0a7d08;text-decoration:none">apexacademy.gg</a> <span style="color:#c4c9cf">&nbsp;|&nbsp;</span> <a href="mailto:admin@apexacademy.gg" style="color:#0a7d08;text-decoration:none">admin@apexacademy.gg</a></p>
    </td>
  </tr></table>`;

export const signatureText = `Best regards,\n\n${SIGNATURE_NAME}\n${SIGNATURE_TITLE}\napexacademy.gg | admin@apexacademy.gg`;
