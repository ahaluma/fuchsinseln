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
