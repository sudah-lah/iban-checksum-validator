# Fastest Bulk IBAN Checksum Validator in Node

![make.fun competition](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/sudah-lah/iban-checksum-validator/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/sudah-lah/iban-checksum-validator/reward.svg)

Entry for the make.fun bounty
[Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

`main.ts` (plain JavaScript, run by Node 22 as `node main.ts`) reads the
single test file from `/input/<id>.in`, one candidate IBAN per line, and
writes `<CC> VALID` / `<CC> INVALID` (or `XX INVALID` when the first two
non-space characters are not both ASCII letters) per line to
`/output/<id>.out`.

How it stays fast:

- One pass over the input as raw bytes with a 256-entry value table
  (digits 0-9, letters of either case 10-35, space/LF/other marked), so
  spaces are skipped and case is folded with no string allocation.
- The mod-97 checksum is accumulated incrementally over the body
  (characters from position 4 on), with the reduction deferred until the
  running value nears 2^31 and the decimal width (10 for digits, 100 for
  letters) taken from a small table; the expanded first four characters are
  folded in at end of line via `body * 10^6 + head`, with `10^6 mod 97 = 27`,
  which is exactly the ISO 13616 rearrangement.
- Answers are written byte by byte into one preallocated output buffer and
  flushed with a single `writeFileSync`.
