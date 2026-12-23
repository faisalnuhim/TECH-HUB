import {
  colors,
  emailButton,
  emailLayout,
  escapeHtml,
  FONT,
  paragraph,
} from "./emailLayout.js";

// إيميل استعادة الباسورد: نص قصير، زر واضح، الرابط تحته كنص، ومدة الصلاحية
// minutes تجي من نفس الرقم اللي يستخدمه الكود للصلاحية، عشان ما يختلفون أبداً
interface Params {
  firstName: string;
  resetUrl: string;
  minutes: number;
  clientUrl?: string | undefined;
}

export const renderResetPasswordEmail = ({ firstName, resetUrl, minutes, clientUrl }: Params) => {
  const safeUrl = escapeHtml(resetUrl);
  const body = `
    ${paragraph(`Hi ${escapeHtml(firstName)},`)}
    ${paragraph("We got a request to reset your password. Click the button below to choose a new one.")}

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px 0;">
      <tr><td align="center">${emailButton("Reset password", resetUrl)}</td></tr>
    </table>

    <!-- مدة الصلاحية بشكل واضح -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px 0;">
      <tr>
        <td bgcolor="${colors.page}" align="center" style="background-color:${colors.page};border:1px solid ${colors.divider};border-radius:12px;padding:12px 16px;font-family:${FONT};font-size:14px;line-height:1.5;color:${colors.text};">
          &#9200; This link expires in <strong>${minutes} minutes</strong>.
        </td>
      </tr>
    </table>

    ${paragraph("If the button does not work, copy this link into your browser:", { muted: true, size: 13 })}
    <p style="margin:0 0 20px 0;font-family:${FONT};font-size:13px;line-height:1.5;word-break:break-all;">
      <a href="${safeUrl}" target="_blank" style="color:#60a5fa;text-decoration:underline;">${safeUrl}</a>
    </p>

    ${paragraph("If you did not ask to reset your password, you can ignore this email. Your password will stay the same.", { muted: true, size: 13 })}
  `;

  return {
    subject: "Reset your password",
    html: emailLayout({
      title: "Reset your password",
      preheader: `Use this link to set a new password. It expires in ${minutes} minutes.`,
      body,
      clientUrl,
    }),
  };
};
