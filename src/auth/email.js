/**
 * Transactional password-reset email via Resend.
 * Configure RESEND_API_KEY as a Worker secret and RESEND_FROM_EMAIL
 * as a Worker variable using a sender address Resend has authorized.
 */

const RESEND_URL = 'https://api.resend.com/emails';

export async function sendPasswordResetEmail(env, { to, resetUrl, username }) {
  const apiKey = env.RESEND_API_KEY;
  const fromEmail = (env.RESEND_FROM_EMAIL || '').trim();

  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim() || !fromEmail) {
    return { ok: false, reason: 'not_configured' };
  }

  const safeName = typeof username === 'string' && username.trim() ? username.trim() : 'there';
  const subject = 'Reset your AreaSkyPlans password';
  const text = [
    `Hi ${safeName},`,
    '',
    'We received a request to reset your AreaSkyPlans password.',
    'Open this link within one hour to choose a new password:',
    resetUrl,
    '',
    'If you did not request this, you can ignore this email. Your password will stay the same.',
    '',
    '— AreaSkyPlans',
  ].join('\\n');

  const html = `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#14201b">
<p>Hi ${escapeHtml(safeName)},</p>
<p>We received a request to reset your AreaSkyPlans password.</p>
<p><a href="${escapeHtml(resetUrl)}">Reset your password</a> (link expires in one hour).</p>
<p>If you did not request this, you can ignore this email. Your password will stay the same.</p>
<p>— AreaSkyPlans</p>
</body></html>`;

  let response;
  try {
    response = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject,
        text,
        html,
      }),
    });
  } catch {
    return { ok: false, reason: 'network' };
  }

  if (!response.ok) return { ok: false, reason: `http_${response.status}` };
  return { ok: true };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
