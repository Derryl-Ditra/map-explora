import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {contactRoute}=await importTs('../src/utils/contactRoute.ts');
const {VENUES}=await importTs('../src/data/venues.ts');

const byId = (id) => VENUES.find(v => v.id === id);

test('every social verdict carries the date it was read', () => {
  const dated = VENUES.filter(v => v.social && !['2026-12-16', '2026-12-17', '2026-12-21'].includes(v.social.checkedAt)); // 2026-12-21: morning-nest-preschool-bojongsari's Instagram was read on this date (holdout QC finding 2), so this sweep date joins the list.
  assert.deepEqual(dated.map(v => v.id), []);
});

test('an active verdict always matches a handle the venue actually has', () => {
  for (const v of VENUES.filter(v => v.social?.active)) {
    const url = v.social.platform === 'tiktok' ? v.tiktok : v.instagram;
    assert.ok(url, `${v.id} has an active ${v.social.platform} verdict but no such handle`);
    assert.equal(contactRoute(v).kind, v.social.platform, v.id);
  }
});

test('an account that fails the three-post bar is recorded with its latest post and is not the route', () => {
  const cases = [
    ['sociable-inclusive-learning-meruya', '2026-11-03'],
    ['the-funtastic-gym-pondok-indah', '2026-10-17'],
    ['kinderra-play-cakung', '2026-08-20'],
    ['smartkidz-kelapa-gading', '2026-06-16'],
  ];
  for (const [id, latest] of cases) {
    const v = byId(id);
    assert.ok(v, id);
    assert.equal(v.social.active, false, id);
    assert.equal(v.social.latestPost, latest, id);
    assert.notEqual(contactRoute(v).kind, 'instagram', id);
    assert.notEqual(contactRoute(v).kind, 'tiktok', id);
  }
});

test('Outgrow is active on its full grid, and routes to Instagram after its website was removed', () => {
  const v = byId('outgrow-alam-sutera');
  assert.equal(v.website, undefined);
  assert.deepEqual(
    { platform: v.social.platform, active: v.social.active, latestPost: v.social.latestPost },
    { platform: 'instagram', active: true, latestPost: '2026-12-13' },
  );
  assert.equal(contactRoute(v).kind, 'instagram');
});

test('a venue with two live accounts keeps the platform already on its record', () => {
  const v = byId('studiorenang-meruya');
  assert.equal(v.social.platform, 'tiktok');
  assert.equal(contactRoute(v).kind, 'tiktok');
});

test('English 1 routes to Instagram, because its TikTok has two posts inside the window, not three', () => {
  const v = byId('english-1-pluit-village');
  assert.equal(v.social.platform, 'instagram');
  assert.equal(contactRoute(v).kind, 'instagram');
});

test('venues with no handle at all still route to a website or Maps, never to a guessed social', () => {
  for (const id of ['gymnademics-bintaro', 'majiku-larangan', 'doki-doki-craft-pluit']) { // 2026-12-21: morning-nest-preschool-bojongsari moved out of this list because a verified handle was found for it (holdout QC finding 2).
    const v = byId(id);
    assert.equal(v.instagram, undefined, id);
    assert.equal(v.tiktok, undefined, id);
    assert.notEqual(contactRoute(v)?.kind, 'instagram', id);
    assert.notEqual(contactRoute(v)?.kind, 'tiktok', id);
  }
});
