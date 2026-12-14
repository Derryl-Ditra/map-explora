// Bounded trading-status check. One request per venue, at least three seconds apart, against the
// venue's own stored source (its branch listing page, or the Maps listing when that is the source).
//
// Candidate output only, the same convention as scripts/harvest: it writes a dated report of what
// each source actually showed and never edits inventory. A result becomes an openStatus row only
// after a person reads the report.
//
//   node scripts/check-open-status.mjs --limit=40
//   node scripts/check-open-status.mjs --limit=40 --official-only
//   node scripts/check-open-status.mjs --ids=deen-haus-alkahf-bintaro,smartkidz-kelapa-gading
//
// Every run names what it read and what it did not, so a status is never older than the batch
// cycle without the report saying so.
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split('=').slice(1).join('=') : fallback;
};
const limit = Number(flag('limit', '40'));
const officialOnly = args.includes('--official-only');
const ids = flag('ids', '') ? flag('ids', '').split(',') : null;
const pauseMs = 3000;
const NEEDS_BROWSER = /^https?:\/\/(www\.)?google\.[a-z.]+\/maps/i;

const out = '.open-status';
await mkdir(out, { recursive: true });
const bundle = `${out}/targets.mjs`;
await build({
  stdin: {
    contents: [
      "import {VENUES} from './src/data/venues';",
      "import {publicInventory} from './src/utils/discovery';",
      "export {classifyOpenStatus, reportFileName} from './src/utils/openStatus';",
      'export default publicInventory(VENUES).map((v) => ({',
      '  id: v.id,',
      "  name: v.chain ? `${v.chain} (${v.branchName})` : v.branchName,",
      '  url: v.operatingStatus?.source || v.sourceUrl,',
      '}));',
    ].join('\n'),
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: bundle,
});
const mod = await import(pathToFileURL(`${process.cwd()}/${bundle}`).href);
const { classifyOpenStatus, reportFileName } = mod;
const all = mod.default.filter((t) => t.url);
const pool = ids
  ? all.filter((t) => ids.includes(t.id))
  : officialOnly
    ? all.filter((t) => !/google\.[a-z.]+\/maps/.test(t.url))
    : all;
const batch = pool.slice(0, limit);
const skipped = all.filter((t) => !batch.includes(t));

const started = new Date().toISOString();
const results = [];
for (const target of batch) {
  const at = Date.now();
  const row = { id: target.id, name: target.name, url: target.url, state: 'unclear', evidence: '', httpStatus: null, error: null };
  try {
    const res = await fetch(target.url, {
      redirect: 'follow',
      headers: { 'user-agent': 'map-explora-open-status/1.0 (+https://derryl-ditra.github.io/map-explora/)' },
    });
    row.httpStatus = res.status;
    const text = await res.text();
    if (NEEDS_BROWSER.test(target.url)) {
      // A Google Maps page is rendered client-side. Plain fetch returns boilerplate, so a read here
      // would be a false all-clear: record it as unclear and let a rendered check settle it.
      row.state = 'unclear';
      row.evidence = 'Maps page needs a rendered browser';
    } else if (!res.ok) {
      row.state = 'unclear';
      row.evidence = `HTTP ${res.status}`;
    } else {
      const verdict = classifyOpenStatus(text);
      row.state = verdict.state;
      row.evidence = verdict.evidence;
    }
  } catch (err) {
    row.error = String(err && err.message ? err.message : err);
  }
  results.push(row);
  const wait = pauseMs - (Date.now() - at);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
}

const report = {
  started,
  finished: new Date().toISOString(),
  rule: 'closed = an explicit closure label on the page; no-closure-label = the page was read and carries no closure label; unclear = the page could not be read. No state claims a branch is open.',
  read: results.map((r) => r.id),
  notRead: skipped.map((t) => t.id),
  results,
};
const file = `${out}/${reportFileName(Date.now())}`;
await writeFile(file, JSON.stringify(report, null, 1));

const count = (s) => results.filter((r) => r.state === s).length;
console.log(`read ${results.length} of ${all.length} venues; not read this run: ${skipped.length}`);
console.log(`closed ${count('closed')} / no closure label ${count('no-closure-label')} / unclear ${count('unclear')}`);
console.log(`report: ${file}`);
