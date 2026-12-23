// القالب المشترك لكل إيميلات الموقع (الطلبات + استعادة الباسورد)
// برامج الإيميل مو متصفحات، فنمشي على قواعد صارمة:
// - جداول (table) بدل div، وكل الستايل inline
// - بدون JavaScript ولا حركة ولا SVG ولا CSS خارجي ولا CSS variables
// - لون خلفية ثابت (bgcolor + background-color) قبل أي تدرج، عشان Outlook اللي ما يعرض التدرج
// - أقصى عرض 600px، ويتصغر لحاله في الجوال

// اسم الموقع (يطلع في الهيدر والفوتر واسم المرسل)
export const SITE_NAME = "Tech Faisal";

// نفس ألوان الوضع الداكن في frontend/src/theme.ts
export const colors = {
  page: "#0a0a0a", // background.default
  card: "#141414", // background.paper
  text: "#ededed", // text.primary
  muted: "#a1a1aa", // text.secondary
  divider: "#27272a", // divider
  blue: "#2563eb", // بداية تدرج البراند
  purple: "#7c3aed", // نهاية تدرج البراند
  navy: "#1e1b4b", // نفس لون الطبقة الخلفية في ستارة انتقال الصفحات
  success: "#66bb6a", // success.main في الوضع الداكن
};

// خطوط موجودة في كل الأجهزة تقريباً، والعربي له بديل بعد
export const FONT =
  "'Inter', 'Segoe UI', 'IBM Plex Sans Arabic', Tahoma, Arial, Helvetica, sans-serif";

const GRADIENT = `linear-gradient(135deg, ${colors.blue} 0%, ${colors.purple} 100%)`;

// يحوّل رموز HTML لنص عادي، عشان محد يكتب كود في اسمه أو العنوان ويطلع في الإيميل
export const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// زر بتدرج البراند. في Outlook يطلع أزرق سادة (ما يدعم التدرج ولا الزوايا الدائرية)
export const emailButton = (label: string, href: string) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
    <tr>
      <td align="center" bgcolor="${colors.blue}" style="background-color:${colors.blue};background-image:${GRADIENT};border-radius:999px;">
        <a href="${escapeHtml(href)}" target="_blank"
          style="display:inline-block;padding:14px 32px;font-family:${FONT};font-size:16px;font-weight:700;line-height:20px;color:#ffffff;text-decoration:none;border-radius:999px;">
          ${escapeHtml(label)}
        </a>
      </td>
    </tr>
  </table>`;

// سطر نص عادي داخل الكرت
export const paragraph = (html: string, opts: { muted?: boolean; size?: number } = {}) =>
  `<p style="margin:0 0 16px 0;font-family:${FONT};font-size:${opts.size ?? 16}px;line-height:1.6;color:${opts.muted ? colors.muted : colors.text};">${html}</p>`;

// خط فاصل
export const divider = () =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" bgcolor="${colors.divider}" style="height:1px;line-height:1px;font-size:1px;background-color:${colors.divider};">&nbsp;</td></tr></table>`;

interface LayoutParams {
  title: string; // عنوان كبير داخل الكرت
  preheader: string; // النص الصغير اللي يطلع جنب العنوان في صندوق الوارد
  body: string; // محتوى الكرت (HTML جاهز ومعمول له escape)
  clientUrl?: string | undefined; // رابط الموقع (للفوتر)
}

// الصفحة كاملة: خلفية داكنة مع توهج أزرق/بنفسجي، هيدر بالتدرج، كرت في النص، وفوتر صغير
export const emailLayout = ({ title, preheader, body, clientUrl }: LayoutParams) => `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <!-- نقول لبرامج الإيميل إن التصميم جاهز للداكن، فما تقلب الألوان من عندها -->
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${escapeHtml(title)}</title>
  <!-- للجوال الصغير بس: نقلل الحواف (البرامج اللي ما تدعمها تتجاهلها عادي) -->
  <style>
    @media only screen and (max-width: 480px) {
      .tf-outer { padding: 20px 8px !important; }
      .tf-head { padding: 22px 16px !important; }
      .tf-card { padding: 24px 16px !important; }
    }
  </style>
</head>
<body bgcolor="${colors.page}" style="margin:0;padding:0;width:100%;background-color:${colors.page};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <!-- نص المعاينة: مخفي داخل الإيميل، ويطلع في قائمة الوارد -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${colors.page};">
    ${escapeHtml(preheader)}&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;
  </div>

  <!-- الخلفية: لون ثابت أول، وبعدين توهج خفيف من فوق (ينتجاهل في Outlook) -->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.page}"
    style="background-color:${colors.page};background-image:radial-gradient(ellipse at top, rgba(124,58,237,0.35) 0%, rgba(37,99,235,0.18) 35%, rgba(10,10,10,0) 70%);">
    <tr>
      <td class="tf-outer" align="center" style="padding:32px 12px;">

        <!-- العمود الرئيسي: 600px بالكثير، ويتصغر في الجوال -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">

          <!-- الهيدر بالتدرج واسم الموقع -->
          <tr>
            <td class="tf-head" align="center" bgcolor="${colors.blue}"
              style="background-color:${colors.blue};background-image:${GRADIENT};border-radius:16px 16px 0 0;padding:28px 24px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                <tr>
                  <td bgcolor="${colors.navy}" width="40" height="40" align="center" valign="middle"
                    style="width:40px;height:40px;background-color:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.35);border-radius:10px;font-family:${FONT};font-size:22px;line-height:40px;color:#ffffff;">
                    &#9889;
                  </td>
                  <td style="padding-left:12px;font-family:${FONT};font-size:24px;font-weight:800;letter-spacing:-0.5px;color:#ffffff;">
                    ${SITE_NAME}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- الكرت -->
          <tr>
            <td class="tf-card" bgcolor="${colors.card}"
              style="background-color:${colors.card};border:1px solid ${colors.divider};border-top:0;border-radius:0 0 16px 16px;padding:32px 28px;">
              <h1 style="margin:0 0 20px 0;font-family:${FONT};font-size:24px;line-height:1.3;font-weight:800;color:${colors.text};">
                ${escapeHtml(title)}
              </h1>
              ${body}
            </td>
          </tr>

          <!-- الفوتر الصغير -->
          <tr>
            <td align="center" style="padding:24px 12px 0 12px;font-family:${FONT};font-size:12px;line-height:1.6;color:${colors.muted};">
              &copy; ${new Date().getFullYear()} ${SITE_NAME}. All rights reserved.<br />
              ${
                clientUrl
                  ? `<a href="${escapeHtml(clientUrl)}" target="_blank" style="color:${colors.muted};text-decoration:underline;">Visit ${SITE_NAME}</a> &middot; `
                  : ""
              }You received this email because of activity on your ${SITE_NAME} account.
            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
