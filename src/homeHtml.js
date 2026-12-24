// Deprecated: home HTML fallback is handled in worker.js via main branch fetch.
// Kept so old imports do not break the module graph during transition.
export function getHomeHtml() {
  return '<!DOCTYPE html><html><body><p>Use worker fallback.</p></body></html>';
}
