// CSV column count: one field count per input line.
// Scanner rules (taken to the letter): a double-quote toggles the in-quotes
// flag, except that a double-quote immediately followed by another one while
// inside quotes consumes both as one literal quote and leaves the flag on.
// A comma while the flag is off separates fields. Lines end at LF only.
// Only the ASCII bytes for comma, double-quote and LF mean anything, so a
// raw byte scan is exact for UTF-8 input (multi-byte sequences never contain
// those byte values).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.INPUT_DIR ?? "/input";
const outputDir = process.env.OUTPUT_DIR ?? "/output";

const name = readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
if (!name) throw new Error("no .in file in input directory");
const data = readFileSync(join(inputDir, name));

const counts: number[] = [];
let fields = 1;
let inQuotes = false;
const length = data.length;

for (let i = 0; i < length; i++) {
  const byte = data[i];
  if (byte === 44) {
    // Comma: a field boundary only while the flag is off.
    if (!inQuotes) fields++;
  } else if (byte === 34) {
    // Double-quote.
    if (inQuotes && data[i + 1] === 34) {
      i++; // doubled quote inside quotes: one literal quote, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else if (byte === 10) {
    // LF: end of line; the next line starts with the flag off.
    counts.push(fields);
    fields = 1;
    inQuotes = false;
  }
  // Every other byte (spaces, tabs, backslashes, BOM, NUL, UTF-8
  // continuation bytes, look-alike commas/quotes) is plain field content.
}
// The brief guarantees a trailing LF; this only guards a truncated file.
if (length > 0 && data[length - 1] !== 10) counts.push(fields);

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, name.slice(0, -3) + ".out"),
  counts.length === 0 ? "" : counts.join("\n") + "\n",
);
