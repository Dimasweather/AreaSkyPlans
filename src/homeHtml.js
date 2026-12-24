import { P0 } from './homeHtml_part0.js';
import { P1 } from './homeHtml_part1.js';
import { P2 } from './homeHtml_part2.js';
import { P3 } from './homeHtml_part3.js';
import { P4 } from './homeHtml_part4.js';
import { P5 } from './homeHtml_part5.js';
export function getHomeHtml() {
  const b64 = P0 + P1 + P2 + P3 + P4 + P5;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
