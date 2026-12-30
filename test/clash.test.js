import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// Seit Version 48 hieß die Flughöhe `this.up` wie die Funktion fürs Loslassen. Danach ließ sich nichts mehr aufstellen.
test('kein Zustand trägt den Namen einer Eingabe- oder Szenenfunktion', () => {
  const dir = new URL('../js/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const s = readFileSync(new URL(f, dir), 'utf8'), names = new Set(['up', 'down', 'move', 'buttons', 'draw', 'update', ...[...s.matchAll(/^  (?:async )?(\w+)\([^)]*\) ?\{/gm)].map(m => m[1])]);
    for (const n of names) assert.ok(!new RegExp(`this\\.${n} ?=[^=>]`).test(s), `${f}: this.${n}`);
  }
});

test('aufgestellte Gegenstände stehen still', () => {
  const s = readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'), line = s.split('\n').find(l => l.includes('for (const h of P.home)') && l.includes('item(ctx'));
  assert.ok(line); assert.ok(!/rot|G\.T|Math\.sin|\bT\b/.test(line)); assert.ok(!/\bh\.t\b/.test(s));
});
