import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');
const {isVerifiedAgeClaim,verifiedPrograms,hasVerifiedAgeEvidence,venueConfirmedForAge}=await importTs('../src/utils/ageMatch.ts');
const shown=VENUES.filter(v=>v.operatingStatus?.state==='official-listed'||v.operatingStatus?.state==='partner-listed');
const claim={level:'branch',verification:'provider-confirmed',minMonths:6,maxMonths:18,providerAgeUrl:'https://provider.example/ages'};
test('UI evidence rejects conflicts, ambiguity, missing bounds, missing sources and catalog claims',()=>{
 assert.equal(isVerifiedAgeClaim(claim),true);
 for(const change of [{sourceConflict:true},{maxMonths:null},{minMonths:null},{maxMonths:5},{providerAgeUrl:undefined},{level:'brand'},{verification:'listed-unconfirmed'}])assert.equal(isVerifiedAgeClaim({...claim,...change}),false);
 assert.equal(isVerifiedAgeClaim(claim,'upper-bound inclusivity ambiguous'),false);
});
test('dataset impact stays explicit without deleting public places',()=>{
 assert.equal(shown.length,179); // 2026-12-22: Taman Palem added, public 178 -> 179, total 189 -> 190. // 2026-12-18: five I Can Read branches added (Citra 2, Kota Wisata, Sentul City, Taman Mini new; Kalimalang upgraded in place), public 168 -> 173, total 180 -> 184.  // 2026-12-04: Sparks Cinere added, 167 -> 168. Earlier: // 2026-11-25 PR #125 audit fix: 4 of the 19 HK venues dropped; shown 171 -> 167, total 183 -> 179.
 // 2026-11-24: enrich1124 Rockstar depth batch lifts verified programs 150 -> 249 and month-59 coverage 3 -> 23 venues.
 // 2026-11-24: enrich1126 adds Kemang's Toddler/Nursery/K1-K2 classes (249 -> 252), and K1&K2 (48-71 mo) makes Kemang confirmed at 59 months (23 -> 24).
 assert.equal(shown.flatMap(verifiedPrograms).length,285); // 2026-12-14: enrich1214 adds one branch-level Preschool claim at SMARTKIDZ Kelapa Gading (284 -> 285). // 2026-12-10: enrich1210 gives 32 English 1 branches a branch-level Small Stars claim (252 -> 284).
 assert.equal(shown.filter(v=>!verifiedPrograms(v).length).length,95); // 2026-12-22: Taman Palem carries brand-level programmes only (94 -> 95). // 2026-12-22: five more I Can Read branches carry brand-level programmes only (89 -> 94). // 2026-12-18: five I Can Read branches added (four new, Kalimalang upgraded); they carry brand-level programmes only, so they count as unverified branches. // 2026-12-14: SMARTKIDZ Kelapa Gading gains a verified program (85 -> 84). // 2026-12-10: 32 English 1 branches gain a verified program (117 -> 85). // 2026-12-04: Sparks Cinere has only brand-level rows (no verified branch program); 116 -> 117. Earlier: // 2026-11-25 PR #125 audit fix: dropped 4 partner-listed venues with no verified programs; 120 -> 116.
 assert.equal(shown.filter(v=>!hasVerifiedAgeEvidence(v)).length,94); // 2026-12-22: same branch, brand-level evidence only (93 -> 94). // 2026-12-22: same five, brand-level evidence only (88 -> 93). // 2026-12-18: five I Can Read branches added (four new, Kalimalang upgraded); they carry brand-level programmes only, so they count as unverified branches. // 2026-12-14: SMARTKIDZ Kelapa Gading gains branch-level age evidence (84 -> 83). // 2026-12-10: 32 English 1 branches gain branch-level age evidence (116 -> 84). // 2026-12-04: Sparks Cinere has no verified branch evidence; 115 -> 116. Earlier: // 2026-11-25 PR #125 audit fix: dropped 4 venues without verified branch evidence; 119 -> 115.
 assert.equal(shown.filter(v=>venueConfirmedForAge(v,59)).length,56); // 2026-12-10: English 1 Small Stars 36-71 mo covers 59 (24 -> 56).
});
test('every confirmed place at all 60 stepper months has visible evidence covering that month',()=>{
 for(let m=0;m<60;m++)for(const v of shown){
  const ages=[...(v.branchAge&&isVerifiedAgeClaim(v.branchAge)?[v.branchAge]:[]),...verifiedPrograms(v).map(p=>p.age)];
  assert.equal(venueConfirmedForAge(v,m),ages.some(a=>a.minMonths<=m&&m<=a.maxMonths));
 }
});
test('hidden class never confirms even away from its ambiguous boundary',()=>{
 const v={programs:[{name:'hidden',offering:'offered',age:claim,note:'upper-bound ambiguous'}]};
 assert.equal(verifiedPrograms(v).length,0);assert.equal(venueConfirmedForAge(v,12),false);
});

test('guide class rows and branch statements share the verified evidence gate',()=>{
 const s=readFileSync(new URL('../src/components/GuideContent.tsx',import.meta.url),'utf8');
 assert.match(s,/isVerifiedAgeClaim\(v.branchAge\)/);assert.match(s,/verifiedPrograms\(v\)/);assert.doesNotMatch(s,/v.programs.filter/);
});

test('Buumi exact baby classes are branch-bound and older holiday claim stays hidden',()=>{
 const expected={ 'buumi-playscape-pacific-place':2,'buumi-playscape-plaza-senayan':2,'buumi-playscape-urban-forest-cipete':1 };
 for(const [id,count] of Object.entries(expected)){const v=VENUES.find(v=>v.id===id);assert.ok(v);const ps=verifiedPrograms(v);assert.equal(ps.length,count);for(const p of ps){assert.equal(p.age.minMonths,6);assert.equal(p.age.maxMonths,18);assert.equal(p.term,'November 2026');assert.match(p.age.providerAgeUrl,/instagram.com\/buumiplayscape\/p\//);}assert.equal(venueConfirmedForAge(v,5),false);assert.equal(venueConfirmedForAge(v,6),true);assert.equal(venueConfirmedForAge(v,18),true);assert.equal(venueConfirmedForAge(v,19),false);}
});

test('Membumi and Genesis exact classes remain separate from conflicting and year-based claims',()=>{
 const m=VENUES.find(v=>v.id==='membumi-playspace-cibubur');const g=VENUES.find(v=>v.id==='genesis-baby-toddler-swim-pejaten');
 assert.deepEqual(verifiedPrograms(m).map(p=>p.name),['GYM Bayi','Musik & Cerita Bayi']);
 assert.deepEqual(verifiedPrograms(g).map(p=>p.name),['Baby Class']);
 assert.equal(m.programs.find(p=>p.name==='GYM Bayi').age.sourceConflict,undefined);
 for(const [v,min,max] of [[m,6,18],[g,4.5,18]]){assert.equal(venueConfirmedForAge(v,min),true);assert.equal(venueConfirmedForAge(v,max),true);assert.equal(venueConfirmedForAge(v,min-0.5),false);assert.equal(venueConfirmedForAge(v,max+1),false);}
 assert.equal(venueConfirmedForAge(g,4),false);assert.equal(venueConfirmedForAge(g,5),true);
});

test('BLS exact sensory class ages stay bound to the published learning centers',()=>{
 // 2026-11-24: enrich1126 adds Kemang's preschool classes from /preschool, so
 // Kemang carries two source pages and two check dates; assert it separately.
 const rows={'bright-little-stars-bintaro':[['Incredible Infant',3,6],['Brilliant Baby',6,12],['Thriving Toddler',12,18],['Talented Toddler',18,24]],'bright-little-stars-bsd-learning-center':[['Incredible Infant',3,6],['Brilliant Baby',6,12],['Thriving Toddler',12,18],['Talented Toddler',18,24]]};
 for(const [id,expected] of Object.entries(rows)){const v=VENUES.find(v=>v.id===id);assert.deepEqual(verifiedPrograms(v).map(p=>[p.name,p.age.minMonths,p.age.maxMonths]),expected);for(const p of verifiedPrograms(v)){assert.match(p.age.providerAgeUrl,/brightlittlestarsedu.com\/programs\//);assert.equal(p.age.sourceCheckedAt,'2026-11-05');}}
 assert.deepEqual(verifiedPrograms(VENUES.find(v=>v.id==='bright-little-stars-bsd-preschool')).map(p=>[p.name,p.age.minMonths,p.age.maxMonths]),[['Toddler',24,35],['Nursery',36,47],['Kindergarten 1 & 2',48,71]]);
 {const k=verifiedPrograms(VENUES.find(v=>v.id==='bright-little-stars-kemang'));
  assert.deepEqual(k.map(p=>[p.name,p.age.minMonths,p.age.maxMonths]),[['Baby Blossoms',6,12],['Giggles and Glows',12,18],['Cuddle Bugs',18,24],['Toddler Class',24,35],['Nursery Class',36,47],['Kindergarten 1 & 2',48,71]]);
  for(const p of k.slice(0,3)){assert.match(p.age.providerAgeUrl,/brightlittlestarsedu.com\/programs\//);assert.equal(p.age.sourceCheckedAt,'2026-11-05');}
  for(const p of k.slice(3)){assert.equal(p.age.providerAgeUrl,'https://www.brightlittlestarsedu.com/preschool');assert.equal(p.age.sourceCheckedAt,'2026-11-24');assert.equal(p.age.level,'branch');}}
 // 2026-11-22: both conflicts settled (dated term PDF; conservative summary bound with AAP second opinion).
 const lp1=VENUES.find(v=>v.id==='rockstar-academy-gandaria-city').programs.find(p=>p.name==='Learn & Play 1').age;
 assert.equal(lp1.sourceConflict,undefined);assert.equal(lp1.minMonths,6);assert.equal(lp1.maxMonths,18);assert.equal(lp1.verification,'provider-confirmed');
 const abBaby=VENUES.find(v=>v.id==='aquatic-baby-bintaro').programs.find(p=>p.name==='Baby Class').age;
 assert.equal(abBaby.sourceConflict,undefined);assert.equal(abBaby.minMonths,6);assert.equal(abBaby.maxMonths,24);
});
