/**
 * Transactional email via Brevo.
 * Configure BREVO_API_KEY and BREVO_FROM_EMAIL as Worker secrets/vars.
 * BREVO_FROM_EMAIL must be a sender address verified in Brevo.
 */

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

export async function sendPasswordResetEmail(env, { to, resetUrl, username }) {
  const apiKey = env.BREVO_API_KEY;
  const fromEmail = (env.BREVO_FROM_EMAIL || '').trim();
  const fromName = (env.BREVO_FROM_NAME || 'AreaSkyPlans').trim();

  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim() || !fromEmail) {
    return { ok: false, reason: 'not_configured' };
  }

  const safeName = typeof username === 'string' && username.trim() ? username.trim() : 'there';
  const subject = 'Reset your AreaSkyPlans password';
  const textContent = [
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

  const htmlContent = `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#14201b">
<p>Hi ${escapeHtml(safeName)},</p>
<p>We received a request to reset your AreaSkyPlans password.</p>
<p><a href="${escapeHtml(resetUrl)}">Reset your password</a> (link expires in one hour).</p>
<p>If you did not request this, you can ignore this email. Your password will stay the same.</p>
<p>— AreaSkyPlans</p>
</body></html>`;

  let response;
  try {
    response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email: to }],
        subject,
        textContent,
        htmlContent,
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
