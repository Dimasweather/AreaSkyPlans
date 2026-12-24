import { C0 } from './home_parts/p0.js';
import { C1 } from './home_parts/p1.js';
import { C2 } from './home_parts/p2.js';
import { C3 } from './home_parts/p3.js';
import { C4 } from './home_parts/p4.js';
import { C5 } from './home_parts/p5.js';
import { C6 } from './home_parts/p6.js';
import { C7 } from './home_parts/p7.js';
/** Full weather homepage (with auth nav) embedded so deploys never serve the stub. */
export function getEmbeddedHomePage() {
  const b64 = C0 + C1 + C2 + C3 + C4 + C5 + C6 + C7;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
