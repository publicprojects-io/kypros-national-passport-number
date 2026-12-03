# Kypros Passport Number (Kypros)

Validate the **Kypros Passport Number** of **Kypros** — Αριθμός Διαβατηρίου / Pasaport Numarası (Κύπρος / Kıbrıs) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Kypros (Κύπρος / Kıbrıs), ISO 3166 code `CY` |
| Identifier | Kypros Passport Number |
| Native name | Αριθμός Διαβατηρίου / Pasaport Numarası |
| Example | `K12345678` (compact form `K12345678`) |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Structure`, `Length` |

Passports issued before 13 December 2010 use the letter 'E' followed by six digits (e.g. E123456); biometric passports issued after that date use the letter 'K' followed by eight digits (e.g. K12345678).

**Where to find it:** Kypros passport issued by the Civil Registry Department of the Ministry of the Interior.

## Format and validation rules

**Format:** passports before 13/12/2010 begin with 'E' followed by 6 digits (e.g. E123456); biometric passports issued after 13/12/2010 begin with 'K' followed by 8 digits (e.g. K12345678).

**Rules:** An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and eight digits. No check digit is published.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/kypros-national-passport-number-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/kypros-national-passport-number-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/kypros-national-passport-number-with-specifications/test-vectors.json)
- [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`kypros-national-passport-number-c`](kypros-national-passport-number-c/) | [README](kypros-national-passport-number-c/README.md) | [spec](kypros-national-passport-number-c/spec/index.md) |
| C++ | [`kypros-national-passport-number-cpp`](kypros-national-passport-number-cpp/) | [README](kypros-national-passport-number-cpp/README.md) | [spec](kypros-national-passport-number-cpp/spec/index.md) |
| C# | [`kypros-national-passport-number-csharp`](kypros-national-passport-number-csharp/) | [README](kypros-national-passport-number-csharp/README.md) | [spec](kypros-national-passport-number-csharp/spec/index.md) |
| Elixir | [`kypros-national-passport-number-elixir`](kypros-national-passport-number-elixir/) | [README](kypros-national-passport-number-elixir/README.md) | [spec](kypros-national-passport-number-elixir/spec/index.md) |
| Go | [`kypros-national-passport-number-go`](kypros-national-passport-number-go/) | [README](kypros-national-passport-number-go/README.md) | [spec](kypros-national-passport-number-go/spec/index.md) |
| Java | [`kypros-national-passport-number-java`](kypros-national-passport-number-java/) | [README](kypros-national-passport-number-java/README.md) | [spec](kypros-national-passport-number-java/spec/index.md) |
| JavaScript | [`kypros-national-passport-number-javascript`](kypros-national-passport-number-javascript/) | [README](kypros-national-passport-number-javascript/README.md) | [spec](kypros-national-passport-number-javascript/spec/index.md) |
| Kotlin | [`kypros-national-passport-number-kotlin`](kypros-national-passport-number-kotlin/) | [README](kypros-national-passport-number-kotlin/README.md) | [spec](kypros-national-passport-number-kotlin/spec/index.md) |
| PHP | [`kypros-national-passport-number-php`](kypros-national-passport-number-php/) | [README](kypros-national-passport-number-php/README.md) | [spec](kypros-national-passport-number-php/spec/index.md) |
| Python | [`kypros-national-passport-number-python`](kypros-national-passport-number-python/) | [README](kypros-national-passport-number-python/README.md) | [spec](kypros-national-passport-number-python/spec/index.md) |
| Ruby | [`kypros-national-passport-number-ruby`](kypros-national-passport-number-ruby/) | [README](kypros-national-passport-number-ruby/README.md) | [spec](kypros-national-passport-number-ruby/spec/index.md) |
| Rust | [`kypros-national-passport-number-rust`](kypros-national-passport-number-rust/) | [README](kypros-national-passport-number-rust/README.md) | [spec](kypros-national-passport-number-rust/spec/index.md) |
| Swift | [`kypros-national-passport-number-swift`](kypros-national-passport-number-swift/) | [README](kypros-national-passport-number-swift/README.md) | [spec](kypros-national-passport-number-swift/spec/index.md) |
| TypeScript | [`kypros-national-passport-number-typescript`](kypros-national-passport-number-typescript/) | [README](kypros-national-passport-number-typescript/README.md) | [spec](kypros-national-passport-number-typescript/spec/index.md) |
| Zig | [`kypros-national-passport-number-zig`](kypros-national-passport-number-zig/) | [README](kypros-national-passport-number-zig/README.md) | [spec](kypros-national-passport-number-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).
