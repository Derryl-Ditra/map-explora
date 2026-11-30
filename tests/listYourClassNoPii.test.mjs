import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('List your class page prints no email address and points to the contact page in both languages', () => {
  const s = fs.readFileSync(new URL('../src/components/ListYourClass.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(s, /@[a-z0-9-]+\.[a-z]{2,}/i);
  assert.doesNotMatch(s, /mailto:|CONTACT_EMAIL/);
  assert.match(s, /contact page/);
  assert.match(s, /halaman kontak/);
  assert.match(s, /\/contact\//);
});
