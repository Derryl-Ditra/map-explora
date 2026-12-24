import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');
const {verifiedPrograms}=await importTs('../src/utils/ageMatch.ts');
const {trialFacts}=await importTs('../src/utils/trialFacts.ts');

const eng1=VENUES.filter(v=>v.chain==='English 1');
const NO_PAGE=['english-1-tamini-square','english-1-tangcity-tangerang','english-1-pajajaran'];
const v=(id)=>VENUES.find(x=>x.id===id);

test('Dec10 English 1 centre pages: trial line and Small Stars band per branch',()=>{
 assert.equal(eng1.length,35);
 const withTrial=eng1.filter(x=>x.trialBooking);
 assert.equal(withTrial.length,35); // 2026-12-25: the three branches with no readable page on Dec 10 now have one (32 -> 35).
 const dec10=withTrial.filter(x=>x.trialBooking.checkedAt==='2026-12-10');
 assert.equal(dec10.length,32); // the Dec 10 pass itself still covers only the 32 pages it could read then
 for(const x of dec10){
  assert.match(x.trialBooking.sourceUrl,/^https:\/\/english1\.co\.id\/school\/[a-z-]+\/[a-z0-9-]+\/$/);
  assert.match(x.trialBooking.text,/free trial class at this branch/i);
  assert.ok(x.trialBooking.textId,'ID text is required so the ID page is not mixed language');
  // the English-only card note is dropped; the structured line carries the trial fact in both languages
  assert.equal(x.cardNote,undefined,`${x.id} has no English-only note on the ID page`);
  const facts=trialFacts(x,'en');
  assert.equal(facts.length,1,`${x.id} shows one trial line`);
  assert.match(facts[0].text,/free trial class at this branch/i);
  assert.match(trialFacts(x,'id')[0].text,/kelas coba gratis/i);
 }
 // 2026-12-25: those three centre pages are readable now, each carrying its own line, so the guard
 // keeps its meaning scoped to the Dec 10 pass instead of forbidding the data forever.
 const dec25=withTrial.filter(x=>x.trialBooking.checkedAt==='2026-12-25');
 assert.deepEqual(dec25.map(x=>x.id).sort(),[...NO_PAGE].sort());
 for(const x of dec25){
  assert.match(x.trialBooking.sourceUrl,/^https:\/\/english1\.co\.id\/school\/[a-z-]+\/[a-z0-9-]+\/$/);
  assert.match(x.trialBooking.text,/free trial class/i);
  assert.ok(x.trialBooking.textId,'ID text is required so the ID page is not mixed language');
  assert.match(x.trialBooking.textId,/kelas percobaan gratis/i);
 }
 for(const id of NO_PAGE){
  const x=v(id);assert.match(x.cardNote,/Free trial class/); // the older chain-home note stays as it was
 }
});

test('Dec10 Small Stars ages are branch-level only where the centre page states them',()=>{
 const branch=eng1.filter(x=>verifiedPrograms(x).length>0);
 assert.equal(branch.length,32); // every centre page carries the program FAQ, Kota Harapan Indah included
 for(const x of branch){
  const p=verifiedPrograms(x).find(q=>q.name==='Small Stars');
  assert.ok(p,`${x.id} Small Stars verified`);
  assert.equal(p.age.level,'branch');
  assert.equal(p.age.verification,'provider-confirmed');
  assert.equal(p.age.minMonths,36);
  assert.equal(p.age.maxMonths,71); // conflicting ages on the page (card 3-6, FAQ 3-5): safe union 36-71
  assert.equal(p.age.sourceCheckedAt,'2026-12-10');
  assert.match(p.age.providerAgeUrl,/^https:\/\/english1\.co\.id\/school\//);
  assert.equal(p.age.bestAvailable,undefined); // brand fallback no longer applies
  assert.equal(p.note,undefined); // the old "branch has not published its own ages" note is gone
 }
 const hi=v('english-1-harapan-indah');
 const hss=verifiedPrograms(hi).find(q=>q.name==='Small Stars');
 assert.ok(hss,'Kota Harapan Indah is branch-level like the others');
 assert.equal(hss.age.maxMonths,71);
});

test('Dec10 leaves other chains untouched',()=>{
 for(const x of VENUES) if(x.chain!=='English 1') assert.equal(x.trialBooking?.checkedAt==='2026-12-10',false,`${x.id} untouched`);
});
