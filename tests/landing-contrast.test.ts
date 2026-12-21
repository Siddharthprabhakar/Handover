// WCAG AA (4.5:1 for text) for the colour pairs the public front door uses.
import assert from "node:assert/strict";
import { test } from "node:test";

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const pairs: [string, string, string][] = [
  ["ink on page", "#1b1a1f", "#f4f2ee"], ["muted on white", "#6f6d75", "#ffffff"], ["crimson on page", "#990000", "#f4f2ee"],
  ["white on crimson button", "#ffffff", "#990000"], ["crimson on white", "#990000", "#ffffff"], ["crimson on rejected pill", "#990000", "#f6e4e4"],
  ["verified green on its pill", "#1d6b47", "#e2f3ea"], ["ink on highlight", "#1b1a1f", "#ffe27a"], ["verified green on quote chip", "#1d6b47", "#f4f2ee"],
];
for (const [name, fg, bg] of pairs) test(`contrast: ${name}`, () => assert.ok(ratio(fg, bg) >= 4.5, `${name} is ${ratio(fg, bg).toFixed(2)}`));
