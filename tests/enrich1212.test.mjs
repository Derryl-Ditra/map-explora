import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');

const FAQ='https://gymnademics.id/id/';
const mine=VENUES.filter(v=>v.chain==='GymnAdemics');

test('Dec13 GymnAdemics: trial class line from the provider FAQ',()=>{
 assert.equal(mine.length,3,'three GymnAdemics centres in the data');
 for(const v of mine){
  assert.ok(v.trialBooking,`${v.id} has a trial line`);
  assert.equal(v.trialBooking.sourceUrl,FAQ);
  assert.equal(v.trialBooking.checkedAt,'2026-12-13');
  assert.match(v.trialBooking.text,/required/i,'the FAQ makes the trial mandatory, not optional');
  assert.match(v.trialBooking.text,/five visits/i);
  assert.match(v.trialBooking.text,/Tuesday to Saturday/i);
  assert.match(v.trialBooking.text,/at this provider/i,'brand-level rule, not a per-centre schedule');
  assert.ok(v.trialBooking.textId,'Bahasa copy for the ID page');
  assert.notEqual(v.trialBooking.textId,v.trialBooking.text);
 }
});

test('Dec13 GymnAdemics: trial coverage moves 83 to 86 places',()=>{
 const withTrial=VENUES.filter(v=>v.trialBooking&&v.trialBooking.text).length;
 // 2026-12-13: GymnAdemics 3 centres get the provider trial rule (83 -> 86).
 // 2026-12-18: I Can Read 27 rows get the provider trial page (86 -> 113).
 assert.equal(withTrial,126); // 2026-12-25: three English 1 branches gain the provider's branch-page trial answer; the other 32 already carried it (123 -> 126). // 2026-12-22: Taman Palem carries the trial line (122 -> 123). // 2026-12-22: five more I Can Read branches carry the trial line (117 -> 122). // 2026-12-18: the four new I Can Read branches carry the trial line too (113 -> 117).
});
