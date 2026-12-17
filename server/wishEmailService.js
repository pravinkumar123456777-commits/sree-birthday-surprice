import nodemailer from 'nodemailer';

const DEFAULT_RECIPIENT = 'pravinkumar123456777@gmail.com';
const PLACEHOLDER_VALUES = new Set([
  'your-gmail-address@gmail.com',
  'your-16-char-gmail-app-password',
]);

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getEmailConfig(env = process.env) {
  const host = (env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(env.SMTP_PORT || 465);
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE.trim() === 'true' : port === 465;
  const user = (env.SMTP_USER || '').trim();
  const pass = (env.SMTP_PASS || '').trim();
  const from = (env.SMTP_FROM || user).trim();
  const to = (env.WISH_RECIPIENT_EMAIL || DEFAULT_RECIPIENT).trim();

  const hasValidCreds =
    Boolean(user && pass) &&
    !PLACEHOLDER_VALUES.has(user.toLowerCase()) &&
    !PLACEHOLDER_VALUES.has(pass.toLowerCase());

  return {
    host,
    port,
    secure,
    user,
    pass,
    from,
    to,
    isConfigured: hasValidCreds,
  };
}

export async function sendWishEmail({
  wishText,
  submittedAt,
  env = process.env,
  transporterOverride = null,
}) {
  const cleanedWish = typeof wishText === 'string' ? wishText.trim() : '';
  if (!cleanedWish) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_WISH',
      error: 'Please write a birthday wish before sending.',
    };
  }

  if (cleanedWish.length > 1500) {
    return {
      ok: false,
      status: 400,
      code: 'WISH_TOO_LONG',
      error: 'Wish text must be 1500 characters or fewer.',
    };
  }

  const timestamp = submittedAt || new Date().toISOString();
  const config = getEmailConfig(env);

  if (!transporterOverride && !config.isConfigured) {
    return {
      ok: false,
      status: 503,
      code: 'EMAIL_NOT_CONFIGURED',
      error:
        'Wish email delivery is not configured on the server yet. Create a local .env file with valid SMTP_USER and SMTP_PASS values and restart the server.',
    };
  }

  try {
    const transporter =
      transporterOverride ||
      nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        auth: {
          user: config.user,
          pass: config.pass,
        },
      });

    const subject = "Sreevarsha's Birthday Wish ⭐";
    const textBody = [
      'A new birthday wish was sent from Sreevarsha - A Little Universe:',
      '',
      `Wish: ${cleanedWish}`,
      `Submitted At: ${timestamp}`,
    ].join('\n');

    const htmlBody = `
      <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #140626; color: #fffaff; border-radius: 16px; border: 1px solid #d8b4fe;">
        <h2 style="color: #fef08a; margin-top: 0;">Sreevarsha's Birthday Wish ⭐</h2>
        <p style="font-size: 16px; line-height: 1.6; color: #f5d0fe;">
          <strong>Wish:</strong><br/>
          ${escapeHtml(cleanedWish).replaceAll('\n', '<br/>')}
        </p>
        <hr style="border: none; border-top: 1px solid rgba(216,180,254,0.25); margin: 18px 0;" />
        <p style="font-size: 13px; color: #d8b4fe; margin: 0;">
          <strong>Submitted At:</strong> ${escapeHtml(timestamp)}
        </p>
      </div>
    `;

    const info = await transporter.sendMail({
      from: config.from || config.user,
      to: config.to,
      subject,
      text: textBody,
      html: htmlBody,
    });

    return {
      ok: true,
      status: 200,
      messageId: info.messageId,
      submittedAt: timestamp,
    };
  } catch (err) {
    const isAuthError =
      err?.code === 'EAUTH' ||
      err?.responseCode === 535 ||
      /invalid login|username and password not accepted/i.test(err?.message || '');

    return {
      ok: false,
      status: 502,
      code: isAuthError ? 'EMAIL_AUTH_FAILED' : 'EMAIL_DELIVERY_FAILED',
      error: isAuthError
        ? 'SMTP authentication failed. Verify SMTP_USER and your Gmail App Password (SMTP_PASS) in .env.'
        : err?.message || 'Unable to deliver email right now.',
    };
  }
}
