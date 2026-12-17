# Fastest CSV Dedupe Sprint in Node

`main.py` writes `/output/entry.txt`: a short Node program (`main.mjs`) that
reads `/input/<id>.in` and writes `/output/<id>.out` with the header printed
once unchanged and exact duplicate data rows removed, keeping the first
occurrence in original order. Rows are compared as whole lines, a single
trailing empty line is ignored, and every output line ends in a newline.

Design: one read, one pass, one `Set`, one write. No dependencies.

Local checks live in `tests/` and are not part of the entry.
