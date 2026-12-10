import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');
const {placeText}=await importTs('../src/utils/placeLanguage.ts');

const FAQ='https://aquatic-baby.com/faq';
const rows=VENUES.filter(v=>v.chain==='Aquatic Baby');

test('Dec11 Aquatic Baby: brand starting price recorded once per branch',()=>{
 assert.equal(rows.length,2);
 for(const v of rows){
  const mine=(v.priceListings||[]).filter(p=>p.sourceUrl===FAQ);
  assert.equal(mine.length,1,`${v.id} carries one brand FAQ listing`);
  const p=mine[0];
  assert.equal(p.sourceKind,'official');
  assert.equal(p.amountIdr,1700000);
  assert.equal(p.unit,'per 7-session package, plus Rp 200.000 upfront fee');
  // the fee has to sit beside the package amount, in the glance tile too, so it never reads as the
  // upfront total (review 2026-12-11)
  assert.match(p.unit,/Rp 200\.000/);
  // the glance tile drops non-tuition charges from its "price from" floor, so the unit and label
  // must not name the fee with a filtered word or the package price disappears from the tile
  assert.doesNotMatch(`${p.unit} ${p.label}`,/registr|enrol|join|admin|ticket|admission|public[- ]play|day pass|drop-in|trial|entry|playground/i,`${v.id} price must stay eligible for the glance tile`);
  assert.equal(p.checkedAt,'2026-12-11');
  assert.match(p.label,/brand starting price/i);
  // the note must not read as this branch's exact fee
  assert.match(p.note,/Per-location fees come from the admin/i);
  // and the price copy must exist in Bahasa for the ID page
  for(const key of ['label','unit','note'])
   assert.ok(placeText(p[key],'id'),`${v.id} ${key} needs a reviewed translation`);
  assert.notEqual(placeText(p.label,'id'),p.label);
 }
});

test('Dec11 Aquatic Baby: no trial line, the provider says there is no trial class',()=>{
 for(const v of rows){
  assert.equal(v.trialBooking,undefined,`${v.id} has no trial class on the FAQ`);
 }
});
