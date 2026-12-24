import test from 'node:test';
import assert from 'node:assert/strict';
import {importTs} from './loadTs.mjs';
const {VENUES}=await importTs('../src/data/venues.ts');
const {isShownToUsers}=await importTs('../src/utils/visibility.ts');
const withHours=VENUES.filter(v=>v.openingHours&&!v.openingHours.source);
test('opening hours: 42 official branch-level captures, all visible venues, well-formed',()=>{
 // 2026-12-16: four more official captures (three Rockstar branches and I Can Read Pluit) once the
 // provider's own pages beat the Maps values, so the official set is no longer all from 2026-11-26.
 assert.deepEqual(withHours.map(v=>v.id).sort(),['bumi-nusantara-montessori-bsd','english-1-aeon-sentul','english-1-bintaro-tangerang','english-1-cempaka-putih','english-1-cibinong','english-1-cibubur','english-1-cikarang','english-1-cikupa-tangerang','english-1-ciledug-tangerang','english-1-cileungsi','english-1-cinere-depok','english-1-cipete','english-1-grand-wisata','english-1-harapan-indah','english-1-jagakarsa-tanjung-barat','english-1-jatiasih','english-1-kemang-pratama','english-1-kota-wisata','english-1-margonda-depok','english-1-pajajaran','english-1-pamulang-tangerang','english-1-pejaten','english-1-permata-hijau','english-1-pesona-square-depok','english-1-pluit-village','english-1-pondok-indah','english-1-puri-indah','english-1-rawamangun','english-1-sawangan-depok','english-1-summarecon','english-1-sunter','english-1-taman-yasmin','english-1-tamini-square','english-1-tangcity-tangerang','english-1-tanjung-duren','english-1-tebet','golden-baby-school-jakarta-garden-city','i-can-read-pluit','kimi-friends-montessori-gading-serpong','rockstar-academy-lippo-mall-kemang','rockstar-academy-mall-of-indonesia','rockstar-academy-pesona-square']);
 for(const v of withHours){
  assert.ok(isShownToUsers(v));
  // Same shape as the Maps rule below: weekday (range) plus hours or closed, comma-separated. The
  // 2026-12-16 captures include a three-segment week, so the single-range form is no longer enough.
  assert.match(v.openingHours.text,/^((Mon|Tue|Wed|Thu|Fri|Sat|Sun)(-(Mon|Tue|Wed|Thu|Fri|Sat|Sun))? (closed|\d\d:\d\d-\d\d:\d\d))(, (Mon|Tue|Wed|Thu|Fri|Sat|Sun)(-(Mon|Tue|Wed|Thu|Fri|Sat|Sun))? (closed|\d\d:\d\d-\d\d:\d\d))*$/);
  assert.match(v.openingHours.sourceUrl,/^https:\/\//);
  assert.match(v.openingHours.checkedAt,/^2026-1[12]-\d\d$/);
 }
 assert.deepEqual(withHours.filter(v=>v.openingHours.checkedAt==='2026-11-26').map(v=>v.id).sort(),['bumi-nusantara-montessori-bsd','golden-baby-school-jakarta-garden-city','kimi-friends-montessori-gading-serpong']);
 assert.deepEqual(withHours.filter(v=>v.openingHours.checkedAt==='2026-12-16').map(v=>v.id).sort(),['i-can-read-pluit','rockstar-academy-lippo-mall-kemang','rockstar-academy-mall-of-indonesia','rockstar-academy-pesona-square']);
 assert.equal(VENUES.find(v=>v.id==='kimi-friends-montessori-gading-serpong').openingHours.text,'Mon-Sat 08:30-15:00');
});

const {hoursTextId,hoursLabel}=await importTs('../src/utils/openingHours.ts');
test('opening hours: Bahasa weekdays and school label',()=>{
 assert.equal(hoursTextId('Mon-Sat 08:30-15:00'),'Sen-Sab 08:30-15:00');
 assert.equal(hoursTextId('Mon-Fri 07:30-14:30'),'Sen-Jum 07:30-14:30');
 assert.equal(hoursLabel('school','en'),'School hours');
 assert.equal(hoursLabel('school','id'),'Jam sekolah');
 assert.equal(hoursLabel(undefined,'id'),'Jam buka');
 assert.deepEqual(withHours.filter(v=>v.openingHours.kind==='school').map(v=>v.id),['golden-baby-school-jakarta-garden-city']);
});

test('opening hours from Google Maps: labelled, dated, well-formed, never over official hours',()=>{
 const maps=VENUES.filter(v=>v.openingHours?.source==='google-maps');
 assert.ok(maps.length>=106); // 2026-12-25: 35 English 1 branches moved from Maps hours to their own pages (136 -> 106)
 for(const v of maps){
  assert.ok(isShownToUsers(v));
  assert.equal(v.openingHours.checkedAt,'2026-11-27');
  assert.match(v.openingHours.sourceUrl,/^https:\/\/www\.google\.com\/maps\//);
  assert.match(v.openingHours.text,/^((Mon|Tue|Wed|Thu|Fri|Sat|Sun)(-(Mon|Tue|Wed|Thu|Fri|Sat|Sun))? (closed|\d\d:\d\d-\d\d:\d\d))(, (Mon|Tue|Wed|Thu|Fri|Sat|Sun)(-(Mon|Tue|Wed|Thu|Fri|Sat|Sun))? (closed|\d\d:\d\d-\d\d:\d\d))*$/);
  for(const m of v.openingHours.text.matchAll(/(\d\d):(\d\d)-(\d\d):(\d\d)/g)) assert.ok(+m[1]*60+ +m[2] < +m[3]*60+ +m[4]);
 }
 assert.equal(VENUES.find(v=>v.id==='kimi-friends-montessori-gading-serpong').openingHours.source,undefined);
 assert.equal(hoursTextId('Mon closed, Tue-Fri 08:30-17:00'),'Sen tutup, Sel-Jum 08:30-17:00');
});

test('Maps hours: venue-hours label and class-time caption; host-club and school hours skipped',async()=>{
 const {hoursLabel,hoursCaption}=await importTs('../src/utils/openingHours.ts');
 assert.equal(hoursLabel(undefined,'en','google-maps'),'Venue hours');
 assert.equal(hoursLabel(undefined,'id','google-maps'),'Jam buka tempat');
 assert.equal(hoursLabel(undefined,'en'),'Opening hours');
 assert.equal(hoursCaption('google-maps','id'),'Jadwal kelas bisa beda. Konfirmasi lewat telepon.');
 assert.equal(hoursCaption(undefined,'en'),'');
 for(const id of ['harahap-jagakarsa','kiddies88-havana-setiamekar']) assert.equal(VENUES.find(v=>v.id===id).openingHours,undefined);
 // split-shift rows (two ranges for one day group) never match the stored format
 for(const v of VENUES.filter(v=>v.openingHours?.source==='google-maps')) assert.ok(!/\d\d:\d\d-\d\d:\d\d[,;]? ?\d\d:\d\d/.test(v.openingHours.text));
});
