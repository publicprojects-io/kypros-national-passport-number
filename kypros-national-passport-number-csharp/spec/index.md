# Spec: Kypros Passport Number (Kypros) — C#

- **Package**: `PublicProjects.KyprosNationalPassportNumber`
- **Source**: [`src/PublicProjects.KyprosNationalPassportNumber/KyprosNationalPassportNumber.cs`](../src/PublicProjects.KyprosNationalPassportNumber/KyprosNationalPassportNumber.cs)
- **Status**: implemented
- **Twin**: the Rust crate `kypros-national-passport-number`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `kypros-national-passport-number` components and validator; [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)

This file is the contract for the package and the source of truth. Where the code, the
XML documentation, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `KyprosNationalPassportNumber.Compact(string value) : string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; throws `ArgumentNullException` only for null.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `K12345678` | `K12345678` |

## Contract

### `KyprosNationalPassportNumber.Validate(string value) : KyprosNationalPassportNumberError?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and eight digits. No check digit is published.
- The rules are tried in this order and the first broken is returned:

1. `KyprosNationalPassportNumberError.Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `KyprosNationalPassportNumberError.Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
3. `KyprosNationalPassportNumberError.Length`: too few or too many characters once separators are removed.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `null` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `null`, `Err(Error::K)` ↔ `KyprosNationalPassportNumberError.K`).

- `KyprosNationalPassportNumber.IsValid(x)` is true exactly when `Validate(x)` is null; it is false for null.
- `KyprosNationalPassportNumber.Parse(x)` throws `KyprosNationalPassportNumberException` with `Error == e` exactly when `Validate(x) == e`; otherwise it holds `Compact(x)`.
- `KyprosNationalPassportNumber.TryParse(x, out id)` returns false exactly when `Parse` would throw.
- `Value` and `ToString()` give the compact form; equality and hashing compare it.
- The constructor is private; `default` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `KyprosNationalPassportNumberError.Characters` | `characters that cannot appear in this identifier` | yes |
| `KyprosNationalPassportNumberError.Length` | `the wrong number of characters` | yes |
| `KyprosNationalPassportNumberError.Checksum` | `the check digit or check letter does not match` | no |
| `KyprosNationalPassportNumberError.Date` | `an embedded date that is not a real calendar date` | no |
| `KyprosNationalPassportNumberError.Structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `K12345678` | `null` |
| `E123456` | `null` |
| `E12345678` | `KyprosNationalPassportNumberError.Length` |
| `X1234567` | `KyprosNationalPassportNumberError.Structure` |
| `§12345678` | `KyprosNationalPassportNumberError.Characters` |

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
2. the code in `src/PublicProjects.KyprosNationalPassportNumber/KyprosNationalPassportNumber.cs`, and the Rust twin's;
3. the XML documentation and the README;
4. the tests, including the worked examples table above.

## References

- [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)
- Lily Design System `kypros-national-passport-number-input` and `kypros-national-passport-number-view` component documentation.
