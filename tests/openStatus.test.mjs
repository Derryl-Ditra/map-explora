import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyOpenStatus, openStatusLine } from '../src/utils/openStatus.ts';

// The classifier is the only place a trading state is decided. It must never guess.
test('a closure label always wins, whatever else is on the page', () => {
  for (const text of [
    'Permanently closed. Monday 09:00-17:00 was the old schedule.',
    'Tempat ini tutup permanen sejak Desember.',
    'Temporarily closed until further notice. Opening hours to be reposted.',
  ]) {
    assert.equal(classifyOpenStatus(text).state, 'closed', text);
  }
});

test('open needs a live listing with an hours block, not just a page', () => {
  assert.equal(classifyOpenStatus('Opening hours: Monday to Saturday 09:00-17:00').state, 'open');
  assert.equal(classifyOpenStatus('Jam buka: Senin sampai Sabtu').state, 'open');
});

test('a weekday on its own is not an hours block', () => {
  assert.equal(classifyOpenStatus('Kelas balita setiap Monday dan Wednesday, daftar lewat WhatsApp.').state, 'unclear');
  assert.equal(classifyOpenStatus('Our Monday class is the most popular one.').state, 'unclear');
  assert.equal(classifyOpenStatus('Opening hours: Monday 09:00-17:00').state, 'open');
  assert.equal(classifyOpenStatus('Senin 09.00-17.00, Selasa 09.00-17.00').state, 'open');
});

test('a page with neither a closure label nor hours is unclear, never open', () => {
  assert.equal(classifyOpenStatus('Kelas renang anak di Kalideres. Usia 4-14.').state, 'unclear');
  assert.equal(classifyOpenStatus('').state, 'unclear');
});

test('every state renders a line that carries the read date', () => {
  const date = '2026-12-14';
  for (const state of ['open', 'closed', 'unclear']) {
    for (const lang of ['en', 'id']) {
      const line = openStatusLine({ state, source: 'https://example.com', checkedAt: date }, lang);
      assert.ok(line.includes(date), `${state}/${lang} must print the date`);
      assert.ok(line.length > 20, `${state}/${lang} must say something`);
    }
  }
});
