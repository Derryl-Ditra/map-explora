import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');
const {KIDDIES88_20261118,default:enrich}=await importTs('../src/data/enrich1118.ts');
const {verifiedPrograms,hasVerifiedAgeEvidence}=await importTs('../src/utils/ageMatch.ts');
const {isShownToUsers}=await importTs('../src/utils/visibility.ts');
const {placeText,publicProgramNote}=await importTs('../src/utils/placeLanguage.ts');
const ids=['kiddies88-maspen-cimuning','kiddies88-waterland-transyogi','kiddies88-havana-setiamekar','kiddies88-wijaya-wisma-jaya'];

test('Nov18 adds exactly four reviewed branches without changing the previous inventory',()=>{
 assert.deepEqual(KIDDIES88_20261118.map(v=>v.id),ids);
 assert.equal(VENUES.length,190); // 2026-12-22: Taman Palem added, public 178 -> 179, total 189 -> 190. // 2026-12-18: five I Can Read branches added (Citra 2, Kota Wisata, Sentul City, Taman Mini new; Kalimalang upgraded in place), public 168 -> 173, total 180 -> 184.  // 2026-12-04: Sparks Cinere added, 179 -> 180. Earlier: // 2026-11-25 PR #125 audit fix: 4 of the 19 HK venues dropped; total 183 -> 179.
 assert.equal(VENUES.filter(isShownToUsers).length,179); // 2026-12-22: Taman Palem added, public 178 -> 179, total 189 -> 190. // 2026-12-18: five I Can Read branches added (Citra 2, Kota Wisata, Sentul City, Taman Mini new; Kalimalang upgraded in place), public 168 -> 173, total 180 -> 184.  // 2026-12-04: Sparks Cinere added, 167 -> 168. Earlier: // 2026-11-25 PR #125 audit fix: 4 of the 19 HK venues dropped; shown 171 -> 167.
 assert.equal(VENUES.filter(isShownToUsers).filter(hasVerifiedAgeEvidence).length,85); // 2026-12-14: SMARTKIDZ Kelapa Gading branch page confirms preschool ages (84 -> 85). // 2026-12-10: English 1 centre pages carry the program FAQ per centre (enrich1210), 32 venues move brand -> branch; 52 -> 84.
 // 2026-11-22 round F: Buumi Urban Forest priced via dated tiket.com listings.
 // 2026-11-22 round H: aquababies-bintaro and aquababies-menteng priced via the official shop page.
 // 2026-11-22 round I: kiddiegym-bogor-siliwangi priced via the official school-fees page.
 assert.equal(VENUES.filter(isShownToUsers).filter(v=>v.priceListings?.length).length,64); // 2026-12-14: SMARTKIDZ Kelapa Gading unconfirmed partner price row removed, provider publishes no fee; 65 -> 64. Earlier: 2026-12-11: Aquatic Baby brand starting price on 2 branches; 63 -> 65. Earlier: 2026-12-08: Sparks Sports Academy per-branch promo prices; 38 -> 63. Earlier:  2026-11-28: Membumi prices hidden until re-read; 39 -> 38.  2026-11-25 PR #125 audit fix: dropped 4 priced HK venues; 43 -> 39.
 const old=structuredClone(VENUES.filter(v=>!ids.includes(v.id))),before=structuredClone(old);
 enrich(old);assert.deepEqual(old.slice(0,before.length),before);
 assert.equal(old.length,before.length+4);
 assert.throws(()=>enrich(old),/Duplicate branch/);
});

test('Nov18 ages and prices come from exact branch brochures, not a partner FAQ or holiday offer',()=>{
 const sourceUrls=new Set();
 for(const id of ids){
  const v=VENUES.find(v=>v.id===id);assert.ok(v);
  assert.equal(v.operatingStatus.state,'official-listed');assert.equal(v.coordinateSource,'maps-pin');
  assert.match(v.operatingStatus.source,/DfXN1WrH2h_/);
  assert.equal(v.lastCheckedAt,'2026-11-18');
  assert.deepEqual(verifiedPrograms(v).map(p=>[p.age.minMonths,p.age.maxMonths]),[[3,18],[18,36]]);
  for(const p of v.programs){assert.equal(p.age.providerAgeUrl,v.sourceUrl);assert.equal(p.age.sourceCheckedAt,'2026-11-18');assert.match(p.note,/undated/);assert.match(p.note,/parent must accompany/i);assert.ok(publicProgramNote(p.note,'id'));}
  sourceUrls.add(v.sourceUrl);
  assert.deepEqual(v.priceListings.map(p=>p.amountIdr),[800000,1200000,2100000,150000]);
  assert.equal(v.priceListings.some(p=>p.amountIdr===250000),false);
  for(const p of v.priceListings){assert.equal(p.sourceKind,'official');assert.equal(p.sourceUrl,v.sourceUrl);assert.equal(p.checkedAt,'2026-11-18');for(const key of ['label','unit','note'])assert.ok(placeText(p[key],'id'),id+' '+key);}
  for(const p of v.priceListings.slice(0,3)){assert.match(p.note,/150,000 registration is extra/);assert.match(p.note,/two companions/);assert.match(p.note,/expiry/);}
  assert.equal(v.reviews.trend,undefined);
  // 2026-11-22 round J: newest-review pulse adds the latest-review month to all four.
  assert.deepEqual(v.reviews.latestReview,{date:id.includes('wijaya')?'2026-10':'2026-11',approximate:true});
  assert.match(v.reviews.sampleNote,id.includes('wijaya')?/only two reviews/:/pool-wide Maps ratings, not ratings of the baby class/);
 }
 assert.equal(sourceUrls.size,4);
 assert.equal(VENUES.find(v=>v.id==='kiddies88-waterland-transyogi').phone,'+62 851-1760-8806');
});

test('Nov18 pool concerns remain visible in English and Bahasa, with bounded attribution',()=>{
 for(const [id,pattern] of [['kiddies88-waterland-transyogi',/cleanliness/],['kiddies88-havana-setiamekar',/privacy/]]){
  const v=VENUES.find(v=>v.id===id);for(const p of v.programs){assert.match(p.note,pattern);assert.match(p.note,/customer/);assert.match(p.note,/not .*safety finding/);assert.match(placeText(p.note,'id'),/pengunjung/);assert.match(placeText(p.note,'id'),/bukan kesimpulan soal keamanan/);assert.equal(p.noteUrl,v.reviews.sourceUrl);}
 }
 const ui=readFileSync(new URL('../src/components/PlacePage.tsx',import.meta.url),'utf8');assert.match(ui,/noteOnce\(p.note\)/); // 2026-11-22 cuts PR: note paragraphs dedupe via noteOnce (publicProgramNote inside)
});

test('Nov18 closure, pin conflicts, historical events and home-visit leads are not promoted',()=>{
 // 2026-11-24: 'majiku' leaves this hold list - majiku-larangan joins as a partner-listed venue with a Maps-verified address (HK batch 4).
 for(const fragment of ['kidzero','biruuu','jiico','pearls','mosart','ben-belajar','clavora'])assert.equal(VENUES.some(v=>v.id.includes(fragment)),false,fragment);
 const decisions=JSON.parse(readFileSync(new URL('../docs/research/capture-decisions.json',import.meta.url),'utf8'));
 const closed=decisions.find(d=>d.sourceUrl.endsWith('/24-sesi-sensory-class'));assert.equal(closed.state,'hold');assert.match(closed.reason,/temporarily closed/);
 const pin=decisions.find(d=>d.sourceUrl.endsWith('/sensory-class-2'));assert.equal(pin.state,'hold');assert.match(pin.reason,/640 m/);
});
