// Structured security events for future Splunk (or similar) ingestion.
// Never log passwords, hashes, session tokens, cookies, or full PII.

/**
 * @param {string} event - short machine name e.g. "auth.login.fail"
 * @param {object} fields - safe fields only
 */
export function securityLog(event, fields = {}) {
  const payload = {
    ts: new Date().toISOString(),
    event: String(event),
    ...fields,
  };
  // Avoid accidental secret keys
  for (const k of Object.keys(payload)) {
    if (/password|token|cookie|hash|secret|authorization/i.test(k)) {
      delete payload[k];
    }
  }
  console.log(JSON.stringify(payload));
}
