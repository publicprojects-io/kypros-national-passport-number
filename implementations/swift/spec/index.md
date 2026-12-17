# Spec: Kypros Passport Number (Kypros) — Swift

- **Package**: `kypros-national-passport-number-with-swift`
- **Source**: [`Sources/PublicProjectsKyprosNationalPassportNumber/KyprosNationalPassportNumber.swift`](../Sources/PublicProjectsKyprosNationalPassportNumber/KyprosNationalPassportNumber.swift)
- **Status**: implemented
- **Twin**: the Rust crate `kypros-national-passport-number`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `kypros-national-passport-number` components and validator; [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)

This file is the contract for the package and the source of truth. Where the code, the
Swift doc comments, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `KyprosNationalPassportNumber.compact(_ value: String) -> String`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; never traps.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `K12345678` | `K12345678` |

## Contract

### `KyprosNationalPassportNumber.validate(_ value: String) -> ErrorKind?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and eight digits. No check digit is published.
- The rules are tried in this order and the first broken is returned:

1. `.characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `.structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
3. `.length`: too few or too many characters once separators are removed.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `nil` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `nil`, `Err(Error::K)` ↔ `ErrorKind.k`, whose `rawValue` is `"K"`).

- `validate` returns either `nil` or an `ErrorKind`.
- `isValid(x)` is true exactly when `validate(x)` is `nil`.
- `parse(x)` throws `e` exactly when `validate(x)` returns `e`; otherwise it returns a `KyprosNationalPassportNumber` holding `compact(x)`. `KyprosNationalPassportNumber(x)` is `nil` exactly when `parse(x)` throws.
- `KyprosNationalPassportNumber.value` and `description` give the compact form; encoding writes it as a single string and decoding validates as `parse` does; two values are equal when the UTF-8 bytes of their compact forms are equal, and order by those bytes.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `.characters` | `characters that cannot appear in this identifier` | yes |
| `.length` | `the wrong number of characters` | yes |
| `.checksum` | `the check digit or check letter does not match` | no |
| `.date` | `an embedded date that is not a real calendar date` | no |
| `.structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `K12345678` | `nil` |
| `E123456` | `nil` |
| `E12345678` | `.length` |
| `X1234567` | `.structure` |
| `§12345678` | `.characters` |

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
2. the code in `Sources/PublicProjectsKyprosNationalPassportNumber/KyprosNationalPassportNumber.swift`, and the Rust twin's;
3. the Swift doc comments and the README;
4. the tests, including the worked examples table above.

## References

- [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)
- Lily Design System `kypros-national-passport-number-input` and `kypros-national-passport-number-view` component documentation.
