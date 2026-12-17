import os

ENTRY = """// main.mjs - CSV dedupe, fastest shape: one whole-file read+split (beats
// per-line streaming), one pass, one Set, one write. Whole-line compare:
// a trailing \\r stays in the line, so CRLF round-trips verbatim. Header is
// never seeded into the seen-set: a data row equal to it survives once.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const id = process.argv[2] ??
  readdirSync('/input').find(f => f.endsWith('.in')).slice(0, -3);
const text = readFileSync(`/input/${id}.in`, 'utf8');
if (!text) writeFileSync(`/output/${id}.out`, '');
else {
  const lines = text.split('\\n');
  if (text.endsWith('\\n')) lines.pop(); // drop single trailing empty line
  const seen = new Set(), kept = [lines[0]]; // header first, unchanged
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    if (seen.size < seen.add(row).size) kept.push(row); // 1 lookup/row
  }
  writeFileSync(`/output/${id}.out`, kept.join('\\n') + '\\n');
}
"""

out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
os.makedirs(out_dir, exist_ok=True)
with open(os.path.join(out_dir, "entry.txt"), "w", encoding="utf-8") as f:
    f.write(ENTRY)
