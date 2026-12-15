import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyOpenStatus, openStatusLine, reportFileName, visibleText } from '../src/utils/openStatus.ts';

// Owner decision 2026-12-14: three states, each printed with its read date, and none of them ever
// says a branch is open. These tests hold that line.
const long = (text) => `${text} ${'Isi halaman sumber untuk cabang ini. '.repeat(8)}`;

test('a closure label always wins, whatever else is on the page', () => {
  for (const text of [
    long('Permanently closed. Monday 09:00-17:00 was the old schedule.'),
    long('Tempat ini tutup permanen sejak Desember.'),
    long('Temporarily closed until further notice. Opening hours to be reposted.'),
  ]) {
    assert.equal(classifyOpenStatus(text).state, 'closed', text.slice(0, 40));
  }
});

test('no state ever claims a branch is open', () => {
  for (const text of [long('Opening hours: Monday to Saturday 09:00-17:00'), long('Jam buka: Senin sampai Sabtu'), long('Kelas renang anak di Kalideres. Usia 4-14.')]) {
    assert.equal(classifyOpenStatus(text).state, 'no-closure-label', text.slice(0, 40));
  }
  const lines = ['closed', 'no-closure-label', 'unclear'].flatMap((state) =>
    ['en', 'id'].map((lang) => openStatusLine({ state, source: 'https://example.com', checkedAt: '2026-12-14' }, lang))
  );
  for (const line of lines) assert.doesNotMatch(line, /\bopen\b|\bbuka\b/i, line);
});

test('a page too short to read is unclear, never no-closure-label', () => {
  assert.equal(classifyOpenStatus('').state, 'unclear');
  assert.equal(classifyOpenStatus('Loading…').state, 'unclear');
  assert.equal(classifyOpenStatus(long('Kelas balita setiap Monday dan Wednesday.')).state, 'no-closure-label');
});

test('a closure label in Bahasa is caught as closed', () => {
  assert.equal(classifyOpenStatus(long('Tempat ini tutup permanen sejak Desember 2025.')).state, 'closed');
});

test('every state renders a line that carries the read date', () => {
  const date = '2026-12-14';
  for (const state of ['closed', 'no-closure-label', 'unclear']) {
    for (const lang of ['en', 'id']) {
      const line = openStatusLine({ state, source: 'https://example.com', checkedAt: date }, lang);
      assert.ok(line.includes(date), `${state}/${lang} must print the date`);
      assert.ok(line.length > 20, `${state}/${lang} must say something`);
    }
  }
});

test('no venue carries an openStatus without a source and a read date', () => {
  const data = readFileSync(new URL('../src/data/openStatus.ts', import.meta.url), 'utf8');
  for (const line of data.split('\n')) {
    if (!line.includes('checkedAt:')) continue;
    assert.match(line, /checkedAt: "\d{4}-\d{2}-\d{2}"/, 'checkedAt must be a plain ISO date');
  }
  const type = readFileSync(new URL('../src/types/venue.ts', import.meta.url), 'utf8');
  assert.ok(type.includes('openStatus?:'), 'the venue type must declare openStatus');
});

test('a report is named by the Jakarta date, so a late-night run cannot overwrite the day before', () => {
  // 02:14 WIB on 15 Dec is 19:14 UTC on 14 Dec: naming by UTC wrote report-2026-12-14.json.
  const wib15 = Date.UTC(2026, 11, 14, 19, 14);
  const wib14 = Date.UTC(2026, 11, 13, 19, 14);
  assert.equal(reportFileName(wib15), 'report-2026-12-15T0214.json');
  assert.equal(reportFileName(wib14), 'report-2026-12-14T0214.json');
  assert.notEqual(reportFileName(wib15), reportFileName(wib14));
});

test('two runs on the same Jakarta day cannot collide either', () => {
  const a = Date.UTC(2026, 11, 14, 18, 0); // 01:00 WIB on the 15th
  const b = Date.UTC(2026, 11, 14, 18, 1); // 01:01 WIB on the 15th
  assert.equal(reportFileName(a), 'report-2026-12-15T0100.json');
  assert.equal(reportFileName(b), 'report-2026-12-15T0101.json');
  assert.notEqual(reportFileName(a), reportFileName(b));
});

test('a closure label inside a script or translation table is not a closure label', () => {
  // A real storefront page ships its own i18n dictionary with a "temporarily_closed" key. The
  // reader never sees that string, so it must not turn a trading branch into a closed one.
  const i18n = `<script>window.__I18N__ = {"temporarily_closed":"Temporarily closed","tutup_sementara":"Tutup sementara"};</script>`;
  const visible = '<h1>Membumi Playspace</h1><p>Kelas Selasa Rp 185.000. Timetable December 2026.</p>';
  const page = `<html><head>${i18n}<style>.a{content:"permanently closed"}</style></head><body>${visible}${'<p>Jadwal kelas mingguan untuk balita.</p>'.repeat(8)}</body></html>`;
  assert.equal(classifyOpenStatus(page).state, 'no-closure-label');
});

test('a closure label in visible markup still counts as closed', () => {
  const page = `<html><body><h1>Studio</h1><p>Temporarily closed until further notice.</p>${'<p>Jadwal kelas lama minggu lalu.</p>'.repeat(10)}</body></html>`;
  assert.equal(classifyOpenStatus(page).state, 'closed');
});

test('a page that is only a script shell is unclear, never no-closure-label', () => {
  const shell = `<html><body><div id="root"></div><script>${'console.log("boot");'.repeat(60)}</script></body></html>`;
  assert.equal(classifyOpenStatus(shell).state, 'unclear');
});

test('a bare less-than sign in the same paragraph does not swallow a closure notice', () => {
  // The old tag strip /<[^>]*>/g ate everything from "< 5 tahun" to the next ">", closure notice
  // included, so the notice has to share the paragraph with the bare "<" for this to guard the fix.
  const filler = 'Jadwal kelas mingguan untuk balita di cabang ini, dengan pendamping. '.repeat(4);
  const page = `<p>Kelas untuk usia < 5 tahun. Tempat ini tutup sementara sejak Desember. ${filler}</p>`;
  assert.equal(classifyOpenStatus(page).state, 'closed');
});

test('a less-than followed by a letter does not open a tag without a closing bracket', () => {
  const filler = 'Jadwal kelas mingguan untuk balita di cabang ini, dengan pendamping. '.repeat(4);
  const page = `<p>Usia <lima tahun. Tempat ini tutup sementara. ${filler}</p>`;
  assert.equal(classifyOpenStatus(page).state, 'closed');
});

test('a malformed numeric entity cannot throw out of the classifier', () => {
  for (const entity of ['&#999999999;', '&#x110000;', '&#0;', '&#xD800;']) {
    const page = `<p>Kelas ${entity} balita.</p>${'<p>Jadwal kelas mingguan untuk balita di cabang ini.</p>'.repeat(6)}`;
    assert.doesNotThrow(() => classifyOpenStatus(page), entity);
    assert.equal(classifyOpenStatus(page).state, 'no-closure-label', entity);
  }
});

test('a closure notice inside noscript still counts, because a plain fetch is the non-JS reader', () => {
  const page = `<p>Kelas balita.</p><noscript><p>Temporarily closed until further notice.</p></noscript>${'<p>Jadwal kelas mingguan untuk balita di cabang ini.</p>'.repeat(6)}`;
  assert.equal(classifyOpenStatus(page).state, 'closed');
});

test('template content is not visible text', () => {
  const page = `<p>Kelas balita.</p><template><p>Temporarily closed until further notice.</p></template>${'<p>Jadwal kelas mingguan untuk balita di cabang ini.</p>'.repeat(6)}`;
  assert.equal(classifyOpenStatus(page).state, 'no-closure-label');
});

test('visibleText returns the text a reader sees', () => {
  assert.equal(visibleText('<p>a &amp; b</p><script>var x = 1;</script>'), 'a & b');
  assert.equal(visibleText('usia < 5 tahun'), 'usia < 5 tahun');
  assert.equal(visibleText('<p>Halo</p><!-- Temporarily closed --><p>dunia</p>'), 'Halo dunia');
  assert.equal(visibleText('<template>Temporarily closed</template>Kelas balita'), 'Kelas balita');
});
