import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');
const {comparisonInventory}=await importTs('../src/utils/comparePlaces.ts');

const BRANCH='https://smartkidz.co.id/cabang/kelapa-gading';
const PARTNER='https://happykamper.io/id/activities/biaya-pendaftaran';
const vis=comparisonInventory(VENUES);
const bc=a=>!!a&&a.level==='branch'&&a.verification==='provider-confirmed';
const priced=v=>Array.isArray(v.priceListings)&&v.priceListings.length>0;

test('Dec14 SMARTKIDZ Kelapa Gading: provider-confirmed age, no published fee, flag cleared',()=>{
 const v=VENUES.find(x=>x.id==='smartkidz-kelapa-gading');
 assert.ok(v,'venue present');
 const p=(v.programs||[]).find(x=>x.age.providerAgeUrl===BRANCH);
 assert.ok(p,'branch page recorded as a program');
 assert.equal(p.name,'Preschool');
 assert.equal(p.age.minMonths,24);
 assert.equal(p.age.maxMonths,36);
 assert.equal(p.age.level,'branch');
 assert.equal(p.age.verification,'provider-confirmed');
 assert.equal(p.age.sourceCheckedAt,'2026-12-14');
 assert.equal(v.pendingReverification,undefined,'re-check flag cleared');
 assert.equal(v.lastCheckedAt,'2026-12-14');
 assert.ok(!(v.priceListings||[]).some(x=>x.sourceUrl===PARTNER),'unconfirmed partner price row removed');
 assert.ok(!(v.priceListings||[]).some(x=>/registration|pendaftaran/i.test(x.label)),'no registration row left');
 assert.ok(!(v.programs||[]).some(x=>x.age.providerAgeUrl===PARTNER),'unconfirmed partner age row removed so the confirmed link points at the provider');
 assert.equal((v.programs||[]).length,1,'only the provider-confirmed program remains');
 assert.ok(vis.includes(v),'venue is visible');
});

test('Dec14 counts move with the flag clear and the partner price removed',()=>{
 const confirmed=vis.filter(v=>(v.programs||[]).some(p=>bc(p.age))||bc(v.branchAge)).length;
 assert.equal(vis.length,179); // 2026-12-22: Taman Palem added, public 178 -> 179, total 189 -> 190. // 2026-12-18: five I Can Read branches added (Citra 2, Kota Wisata, Sentul City, Taman Mini new; Kalimalang upgraded in place), public 168 -> 173, total 180 -> 184. 
 assert.equal(confirmed,85); // 2026-12-14: SMARTKIDZ Kelapa Gading confirmed age (84 -> 85).
 assert.equal(vis.filter(priced).length,64); // 2026-12-14: unconfirmed Happy Kamper registration row removed (65 -> 64).
});
