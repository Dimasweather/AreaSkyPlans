// Shared client helpers for auth pages. No secrets; talks only to same-origin API.

export async function api(path, { method = 'GET', body, csrf } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (csrf) headers['X-CSRF-Token'] = csrf;

  try {
    const res = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: 'Network error. Check your connection and try again.' } };
  }
}

export function showMsg(el, text, type) {
  if (!el) return;
  el.hidden = !text;
  el.textContent = text || '';
  el.className = 'msg' + (type ? ' ' + type : '');
}

export async function currentSession() {
  const { ok, data } = await api('/api/auth/me');
  if (!ok || !data?.authenticated) return null;
  return data;
}
