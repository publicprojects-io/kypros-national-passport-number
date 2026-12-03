# Spec: Kypros Passport Number (Kypros) — C

- **Package**: `kypros-national-passport-number-with-c`
- **Source**: [`src/kypros_national_passport_number.c`](../src/kypros_national_passport_number.c)
- **Status**: implemented
- **Twin**: the Rust crate `kypros-national-passport-number`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `kypros-national-passport-number` components and validator; [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)

This file is the contract for the package and the source of truth. Where the code, the
Doxygen comments, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Kypros (Κύπρος / Kıbrıs) |
| ISO 3166 code | `CY` |
| Identifier | Kypros Passport Number |
| Native name | Αριθμός Διαβατηρίου / Pasaport Numarası |
| Check digit | none published |

Passports issued before 13 December 2010 use the letter 'E' followed by six digits (e.g. E123456); biometric passports issued after that date use the letter 'K' followed by eight digits (e.g. K12345678).

Where a person finds it: Kypros passport issued by the Civil Registry Department of the Ministry of the Interior.

## Format

passports before 13/12/2010 begin with 'E' followed by 6 digits (e.g. E123456); biometric passports issued after 13/12/2010 begin with 'K' followed by 8 digits (e.g. K12345678).

## Normalization

### `size_t kypros_national_passport_number_compact(const char *value, char *out, size_t out_size)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; `NULL` compacts to the empty string; returns the full length and writes at most `out_size` bytes, NUL included.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `K12345678` | `K12345678` |

## Contract

### `kypros_national_passport_number_result kypros_national_passport_number_validate(const char *value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and eight digits. No check digit is published.
- The rules are tried in this order and the first broken is returned:

1. `KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `KYPROS_NATIONAL_PASSPORT_NUMBER_STRUCTURE`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
3. `KYPROS_NATIONAL_PASSPORT_NUMBER_LENGTH`: too few or too many characters once separators are removed.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `KYPROS_NATIONAL_PASSPORT_NUMBER_OK` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `KYPROS_NATIONAL_PASSPORT_NUMBER_OK`, `Err(Error::K)` ↔ `KYPROS_NATIONAL_PASSPORT_NUMBER_K`).

- `kypros_national_passport_number_validate` returns `KYPROS_NATIONAL_PASSPORT_NUMBER_OK` (zero) or exactly one of the five error kinds; `NULL` gives `KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS`.
- `kypros_national_passport_number_is_valid(x)` is true exactly when `kypros_national_passport_number_validate(x)` is `KYPROS_NATIONAL_PASSPORT_NUMBER_OK`.
- `kypros_national_passport_number_compact(x, out, size)` returns the length of the compact form and, when `out` is not `NULL` and `size` is not zero, writes as much of it as fits followed by a NUL (as `snprintf` does); `out` may be `NULL` (then nothing is written).
- `kypros_national_passport_number_parse(x, &v)` returns what `kypros_national_passport_number_validate(x)` returns; on `KYPROS_NATIONAL_PASSPORT_NUMBER_OK`, `v.compact` holds the compact form, otherwise the empty string.
- `kypros_national_passport_number_describe(k)` returns the fixed description of `k`, the same text as the Rust crate's `Display`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS` | `characters that cannot appear in this identifier` | yes |
| `KYPROS_NATIONAL_PASSPORT_NUMBER_LENGTH` | `the wrong number of characters` | yes |
| `KYPROS_NATIONAL_PASSPORT_NUMBER_CHECKSUM` | `the check digit or check letter does not match` | no |
| `KYPROS_NATIONAL_PASSPORT_NUMBER_DATE` | `an embedded date that is not a real calendar date` | no |
| `KYPROS_NATIONAL_PASSPORT_NUMBER_STRUCTURE` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `K12345678` | `KYPROS_NATIONAL_PASSPORT_NUMBER_OK` |
| `E123456` | `KYPROS_NATIONAL_PASSPORT_NUMBER_OK` |
| `E12345678` | `KYPROS_NATIONAL_PASSPORT_NUMBER_LENGTH` |
| `X1234567` | `KYPROS_NATIONAL_PASSPORT_NUMBER_STRUCTURE` |
| `§12345678` | `KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `src/kypros_national_passport_number.c`, and the Rust twin's;
3. the Doxygen comments and the README;
4. the tests, including the worked examples table above.

## References

- [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)
- Lily Design System `kypros-national-passport-number-input` and `kypros-national-passport-number-view` component documentation.
