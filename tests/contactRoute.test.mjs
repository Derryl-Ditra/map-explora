import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {contactRoute, contactLabel}=await importTs('../src/utils/contactRoute.ts');
const {VENUES}=await importTs('../src/data/venues.ts');

const base = { id: 'x', sourceUrl: '', lastCheckedAt: null, fitStatus: 'x', programs: [] };

test('an active social route wins and is labelled as itself', () => {
  const v = { ...base, instagram: 'https://www.instagram.com/a/', website: 'https://example.com/',
    social: { platform: 'instagram', active: true, latestPost: '2026-12-15', checkedAt: '2026-12-16' } };
  assert.deepEqual(contactRoute(v), { kind: 'instagram', url: 'https://www.instagram.com/a/' });
  assert.equal(contactLabel('instagram', 'id'), 'Instagram');
});

test('an inactive social route falls through to the website', () => {
  const v = { ...base, instagram: 'https://www.instagram.com/a/', website: 'https://example.com/',
    social: { platform: 'instagram', active: false, latestPost: '2026-08-15', checkedAt: '2026-12-16' } };
  assert.equal(contactRoute(v).kind, 'website');
  assert.equal(contactLabel('website', 'id'), 'Situs web');
});

test('with no website the route falls to the Maps listing', () => {
  const v = { ...base, openingHours: { text: 'Mon-Sun 10:00-21:00', sourceUrl: 'https://www.google.com/maps/place/x', checkedAt: '2026-12-16' } };
  assert.deepEqual(contactRoute(v), { kind: 'maps', url: 'https://www.google.com/maps/place/x' });
  assert.equal(contactLabel('maps', 'en'), 'Google Maps');
});

test('no route at all returns null rather than a guess', () => {
  assert.equal(contactRoute({ ...base }), null);
});

test('the removed domains are gone from the data and social venues route to social', () => {
  // I Can Read is no longer in this list: its site answers again and was restored on 2026-12-18.
  const gone = VENUES.filter(v => /^(gymnademics-|studiorenang-|outgrow-)/.test(v.id));
  for (const v of gone) assert.equal(v.website, undefined, v.id);
  const sr = VENUES.find(v => v.id === 'studiorenang-meruya');
  assert.equal(contactRoute(sr).kind, 'tiktok');
  assert.equal(VENUES.find(v => v.id === 'i-can-read-pluit').social.latestPost, '2026-12-15');
  assert.equal(VENUES.find(v => v.id === 'outgrow-alam-sutera').social.active, true);
  assert.equal(VENUES.find(v => v.id === 'gymnademics-bintaro').social, undefined);
});
