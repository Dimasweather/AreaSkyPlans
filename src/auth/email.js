/**
 * Transactional email via Resend (https://resend.com).
 * API key must live only in Worker secrets (RESEND_API_KEY). Never ship to the browser.
 */

const RESEND_URL = 'https://api.resend.com/emails';

/**
 * Send a password-reset message containing only a one-time link (raw token in URL, never hashes).
 * @returns {{ ok: true } | { ok: false, reason: string }}
 */
export async function sendPasswordResetEmail(env, { to, resetUrl, username }) {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return { ok: false, reason: 'not_configured' };
  }

  const from = (env.RESEND_FROM_EMAIL || '').trim() || 'AreaSkyPlans <onboarding@resend.dev>';
  const safeName = typeof username === 'string' && username.trim() ? username.trim() : 'there';
  // Only include the reset URL and a display name — never passwords, hashes, session tokens, or account IDs.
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
  ].join('\n');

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
        from,
        to: [to],
        subject,
        text,
        html,
      }),
    });
  } catch {
    return { ok: false, reason: 'network' };
  }

  if (!response.ok) {
    // Do not log response body (may contain provider details); status only.
    return { ok: false, reason: `http_${response.status}` };
  }
  return { ok: true };
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
