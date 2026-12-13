import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');
const {comparisonInventory}=await importTs('../src/utils/comparePlaces.ts');

const BRANCH='https://smartkidz.co.id/cabang/kelapa-gading';
const vis=comparisonInventory(VENUES);
const bc=a=>!!a&&a.level==='branch'&&a.verification==='provider-confirmed';

test('Dec14 SMARTKIDZ Kelapa Gading: official branch page confirms a preschool age',()=>{
 const v=VENUES.find(x=>x.id==='smartkidz-kelapa-gading');
 assert.ok(v,'venue present');
 const p=(v.programs||[]).find(x=>x.age.providerAgeUrl===BRANCH);
 assert.ok(p,'official branch page recorded as a program');
 assert.equal(p.name,'Preschool');
 assert.equal(p.age.minMonths,24);
 assert.equal(p.age.maxMonths,36);
 assert.equal(p.age.level,'branch');
 assert.equal(p.age.verification,'provider-confirmed');
 assert.equal(p.age.sourceCheckedAt,'2026-12-14');
 const partner=(v.programs||[]).find(x=>x.age.providerAgeUrl&&x.age.providerAgeUrl.includes('happykamper'));
 assert.ok(partner,'the partner listing row is left in place');
 assert.equal(partner.age.verification,'listed-unconfirmed');
 assert.ok(vis.includes(v),'venue is visible in the comparison inventory');
});

test('Dec14 confirmed branch ages move 84 to 85 of 168',()=>{
 const confirmed=vis.filter(v=>(v.programs||[]).some(p=>bc(p.age))||bc(v.branchAge)).length;
 assert.equal(vis.length,168);
 assert.equal(confirmed,85); // 2026-12-14: SMARTKIDZ Kelapa Gading preschool age from the branch page (84 -> 85).
});
