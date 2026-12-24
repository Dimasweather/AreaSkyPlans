// Optional helper: not used by the Worker until public/index.html is restored on this branch.
// Prefer restoring public/index.html from main (see AUTH.md).
export function getEmbeddedHomePage() {
  throw new Error('Embedded homepage is not configured; restore public/index.html from main.');
}
