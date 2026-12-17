import os

ENTRY = """import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const id = process.argv[2] ??
  readdirSync('/input').find((f) => f.endsWith('.in')).slice(0, -3);
const text = readFileSync(`/input/${id}.in`, 'utf8');

if (text === '') {
  writeFileSync(`/output/${id}.out`, '');
} else {
  const lines = text.split('\\n');
  if (text.endsWith('\\n')) lines.pop();
  const seen = new Set();
  const out = [lines[0]];
  for (const row of lines.slice(1)) {
    if (!seen.has(row)) {
      seen.add(row);
      out.push(row);
    }
  }
  writeFileSync(`/output/${id}.out`, out.join('\\n') + '\\n');
}
"""

out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
os.makedirs(out_dir, exist_ok=True)
with open(os.path.join(out_dir, "entry.txt"), "w", encoding="utf-8") as f:
    f.write(ENTRY)
