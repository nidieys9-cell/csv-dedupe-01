// Local checks only; not part of the entry. Run: node tests/run.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const tmp = join(tmpdir(), 'csv-dedupe-test');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(join(tmp, 'entry-out'), { recursive: true });

// 1. The entry program itself: main.py -> entry.txt (1..1000 chars).
execFileSync('python3', ['-P', '-s', join(root, 'main.py')], {
  env: { ...process.env, MAKEFUN_OUTPUT_DIR: join(tmp, 'entry-out') },
});
const entry = readFileSync(join(tmp, 'entry-out', 'entry.txt'), 'utf8');
console.log(`entry.txt: ${entry.length} chars`);
if (entry.length < 1 || entry.length > 1000) throw new Error('entry length out of gate');
const mjs = join(tmp, 'main.mjs');
writeFileSync(mjs, entry);

// 2. Run the extracted Node program against real /input and /output.
mkdirSync('/input', { recursive: true });
mkdirSync('/output', { recursive: true });

const cases = [
  ['basic dup + order', 'id,name\n1,ann\n2,bob\n1,ann\n3,cid\n2,bob\n', 'id,name\n1,ann\n2,bob\n3,cid\n'],
  ['header repeated as data', 'a,b\nx,y\na,b\na,b\n', 'a,b\nx,y\na,b\n'],
  ['trailing empty line ignored', 'a\n1\n', 'a\n1\n'],
  ['empty data row before trailing newline kept', 'a\n1\n\n', 'a\n1\n\n'],
  ['no trailing newline', 'a\n1\n1', 'a\n1\n'],
  ['only header, no newline', 'a,b', 'a,b\n'],
  ['only header, newline', 'a,b\n', 'a,b\n'],
  ['empty file', '', ''],
  ['empty data rows dedupe', 'a\n\n1\n\n', 'a\n\n1\n'],
  ['CRLF preserved verbatim', 'a,b\r\n1,x\r\n1,x\r\n2,y\r\n', 'a,b\r\n1,x\r\n2,y\r\n'],
  ['whitespace is significant', 'a\n1 \n1\n1 \n', 'a\n1 \n1\n'],
  ['quoted commas untouched', 'a\n"x,y"\n"x,y"\n', 'a\n"x,y"\n'],
  ['single newline = empty header', '\n', '\n'],
  ['all rows duplicate', 'h\nr\nr\nr\nr', 'h\nr\n'],
];

let pass = 0;
for (const [name, input, expected] of cases) {
  writeFileSync('/input/case.in', input);
  rmSync('/output/case.out', { force: true });
  execFileSync('node', [mjs, 'case']);
  const got = readFileSync('/output/case.out', 'utf8');
  if (got !== expected) {
    throw new Error(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(expected)}`);
  }
  console.log(`ok - ${name}`);
  pass++;
}

// No-arg run discovers the single .in file in /input.
rmSync('/input/case.in', { force: true });
writeFileSync('/input/solo.in', 'h\n1\n1\n2\n');
execFileSync('node', [mjs]);
const solo = readFileSync('/output/solo.out', 'utf8');
if (solo !== 'h\n1\n2\n') throw new Error(`no-arg discovery: got ${JSON.stringify(solo)}`);
console.log('ok - no-arg id discovery');
pass++;

// 3. Perf smoke: 1M rows, 100k unique.
const rows = ['id,val'];
for (let i = 0; i < 1_000_000; i++) rows.push(`${i % 100_000},v${i % 100_000}`);
writeFileSync('/input/big.in', rows.join('\n') + '\n');
const t0 = performance.now();
execFileSync('node', [mjs, 'big']);
const ms = performance.now() - t0;
const outLines = readFileSync('/output/big.out', 'utf8').split('\n').length - 1;
if (outLines !== 100_001) throw new Error(`big: ${outLines} lines, want 100001`);
console.log(`ok - big file: 1,000,000 rows -> ${outLines} lines in ${ms.toFixed(0)} ms`);
pass++;

for (const f of ['/input/solo.in', '/input/big.in', '/output/case.out', '/output/solo.out', '/output/big.out']) {
  rmSync(f, { force: true });
}
console.log(`\n${pass} checks passed`);
