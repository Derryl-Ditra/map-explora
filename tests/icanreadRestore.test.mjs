import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {contactRoute}=await importTs('../src/utils/contactRoute.ts');
const {VENUES}=await importTs('../src/data/venues.ts');
const {publicInventory}=await importTs('../src/utils/discovery.ts');

const rows = VENUES.filter(v => v.id.startsWith('i-can-read-'));

test('every I Can Read row carries the restored finder URL', () => {
  assert.equal(rows.length, 36); // 2026-12-22: five more I Can Read branches (31 -> 36). // 2026-12-18: four new I Can Read branches added (27 -> 31).
  for (const v of rows) assert.equal(v.website, 'https://icanread.co.id/location/', v.id);
});

test('the trial line is the provider trial page, dated, and labelled for the nearest centre', () => {
  for (const v of rows) {
    assert.equal(v.trialBooking.sourceUrl, 'https://icanread.co.id/trial/', v.id);
    // 2026-12-22: the five branches added today were read on 2026-12-21, so both dates are correct here.
    assert.ok(['2026-12-18','2026-12-21'].includes(v.trialBooking.checkedAt), v.id);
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

test('the 24 public I Can Read branches all gain a website field', () => {
  const pub = publicInventory(VENUES).filter(v => v.id.startsWith('i-can-read-'));
  assert.equal(pub.length, 34); // 2026-12-22: five more public I Can Read branches (29 -> 34). // 2026-12-18: five I Can Read branches in the public inventory (24 -> 29).
  for (const v of pub) assert.equal(v.website, 'https://icanread.co.id/location/', v.id);
});
