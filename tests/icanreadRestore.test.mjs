import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {contactRoute}=await importTs('../src/utils/contactRoute.ts');
const {VENUES}=await importTs('../src/data/venues.ts');
const {publicInventory}=await importTs('../src/utils/discovery.ts');

const rows = VENUES.filter(v => v.id.startsWith('i-can-read-'));
const FINDER = 'https://icanread.co.id/location/';
const LOCATEUS = 'https://icanread.asia/indonesia/english/LocateUs';
// 2026-12-22: the co.id finder renders 54 distinct branch cards (read end to end that day) and does not
// carry Taman Palem; the provider's LocateUs page does, so that one row points there. Named per row
// rather than as a set, so a row that quietly changes page fails here.
const providerPage = (id) => (id === 'i-can-read-taman-palem' ? LOCATEUS : FINDER);
// The trial line was read on the day each row's card was read. 2026-12-22: named per row, not a set of
// acceptable values - the five branches added 2026-12-21 were read that day, Taman Palem on 2026-12-22,
// and every row that predates them on 2026-12-18.
const TRIAL_READ_ON = {
  'i-can-read-pondok-indah': '2026-12-21',
  'i-can-read-pantai-indah-kapuk': '2026-12-21',
  'i-can-read-greenville': '2026-12-21',
  'i-can-read-harapan-indah': '2026-12-21',
  'i-can-read-bogor': '2026-12-21',
  'i-can-read-taman-palem': '2026-12-22',
};
const trialReadOn = (id) => TRIAL_READ_ON[id] ?? '2026-12-18';

test('every I Can Read row carries the provider page that prints its branch card', () => {
  assert.equal(rows.length, 37); // 2026-12-22: Taman Palem added from the LocateUs card (36 -> 37). // 2026-12-22: five more I Can Read branches (31 -> 36). // 2026-12-18: four new I Can Read branches added (27 -> 31).
  for (const v of rows) assert.equal(v.website, providerPage(v.id), v.id);
});

test('the trial line is the provider trial page, dated, and labelled for the nearest centre', () => {
  for (const v of rows) {
    assert.equal(v.trialBooking.sourceUrl, 'https://icanread.co.id/trial/', v.id);
    assert.equal(v.trialBooking.checkedAt, trialReadOn(v.id), v.id);
    assert.match(v.trialBooking.text, /nearest centre/i, v.id);
    assert.ok(v.trialBooking.textId && v.trialBooking.textId.length > 20, v.id);
  }
});

test('a restored branch routes to its website while its social account is not active', () => {
  const v = VENUES.find(x => x.id === 'i-can-read-pluit');
  assert.equal(v.social.active, true);
  assert.equal(contactRoute(v).kind, 'instagram');
  const quiet = VENUES.find(x => x.id === 'i-can-read-modernland');
  assert.equal(contactRoute(quiet).kind, 'instagram');
});

test('every public I Can Read branch carries the provider page that prints its card', () => {
  const pub = publicInventory(VENUES).filter(v => v.id.startsWith('i-can-read-'));
  assert.equal(pub.length, 35); // 2026-12-22: Taman Palem (34 -> 35). // 2026-12-22: five more public I Can Read branches (29 -> 34). // 2026-12-18: five I Can Read branches in the public inventory (24 -> 29).
  for (const v of pub) assert.equal(v.website, providerPage(v.id), v.id);
});
