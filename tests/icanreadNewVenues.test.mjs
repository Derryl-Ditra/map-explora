import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');
const {publicInventory}=await importTs('../src/utils/discovery.ts');

const NEW = ['i-can-read-citra-2','i-can-read-kota-wisata','i-can-read-sentul-city','i-can-read-taman-mini','i-can-read-kalimalang'];

test('the five new I Can Read branches are in the public inventory', () => {
  const pub = publicInventory(VENUES).map(v => v.id);
  for (const id of NEW) assert.ok(pub.includes(id), id);
  assert.equal(new Set(VENUES.map(v => v.id)).size, VENUES.length, 'no duplicate venue ids');
});

test('each new branch carries a street address and a provider-address point', () => {
  for (const id of NEW) {
    const v = VENUES.find(x => x.id === id);
    assert.ok(v, id);
    assert.match(v.address, /\d/, `${id} address carries a number`);
    assert.match(v.address, /Jakarta|Bogor|Bekasi|Tangerang|Depok/, `${id} address names its city or regency`);
    // 2026-12-21: Taman Mini's point moved to its Maps listing's own pin, which is better evidence than a geocode of the same printed address (enrich1223). The other four keep the geocoded provider point.
    assert.equal(v.coordinateSource, id === 'i-can-read-taman-mini' ? 'maps-pin' : 'provider-address', id);
    assert.ok(Math.abs(v.lat + 6) < 1 && Math.abs(v.lng - 106) < 2, `${id} point is in Jabodetabek`);
    assert.equal(v.operatingStatus.state, 'official-listed', id);
    assert.equal(v.operatingStatus.source, 'https://icanread.co.id/location/', id);
  }
});

test('the new branches get the website, the trial line and the brand programmes', () => {
  for (const id of NEW) {
    const v = VENUES.find(x => x.id === id);
    assert.equal(v.website, 'https://icanread.co.id/location/', id);
    assert.equal(v.trialBooking.checkedAt, '2026-12-18', id);
    assert.ok(v.programs.length >= 2, id);
    assert.equal(v.chain, 'I Can Read', id);
  }
});

test('Kalimalang was upgraded in place, not duplicated', () => {
  const k = VENUES.filter(v => v.id === 'i-can-read-kalimalang');
  assert.equal(k.length, 1);
  assert.match(k[0].address, /Pahlawan Revolusi/);
});
