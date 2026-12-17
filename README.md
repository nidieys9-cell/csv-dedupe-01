[![make.fun](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/nidieys9-cell/csv-dedupe-01/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/nidieys9-cell/csv-dedupe-01/reward.svg)](https://make.fun)

# Fastest CSV Dedupe Sprint in Node

`main.py` writes `/output/entry.txt`: a short Node program (`main.mjs`) that
reads `/input/<id>.in` and writes `/output/<id>.out` with the header printed
once unchanged and exact duplicate data rows removed, keeping the first
occurrence in original order. Rows are compared as whole lines, a single
trailing empty line is ignored, and every output line ends in a newline.

Design: one read, one pass, one `Set`, one write. No dependencies.

Local checks live in `tests/` and are not part of the entry.
