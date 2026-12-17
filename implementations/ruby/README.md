# kypros-national-passport-number-with-ruby

Validate the **Kypros Passport Number** of **Kypros** — Αριθμός Διαβατηρίου / Pasaport Numarası (Κύπρος / Kıbrıs) — in Ruby.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Ruby twin of the Rust crate [`kypros-national-passport-number`](https://github.com/publicprojects-io/kypros-national-passport-number/tree/main/implementations/rust): same rules, same results.

## Introduction

Passports issued before 13 December 2010 use the letter 'E' followed by six digits (e.g. E123456); biometric passports issued after that date use the letter 'K' followed by eight digits (e.g. K12345678).

**Where to find it:** Kypros passport issued by the Civil Registry Department of the Ministry of the Interior.

| | |
|---|---|
| Country | Kypros (Κύπρος / Kıbrıs), ISO 3166 code `CY` |
| Identifier | Kypros Passport Number |
| Native name | Αριθμός Διαβατηρίου / Pasaport Numarası |
| Check digit | none published; format rules only |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

```sh
gem install publicprojects-kypros-national-passport-number
```

Or in a Gemfile:

```ruby
gem "publicprojects-kypros-national-passport-number"
```

The gem needs Ruby 3.0 or later and has no dependencies. Load it with `require "publicprojects/kypros_national_passport_number"`; everything lives in the module `PublicProjects::KyprosNationalPassportNumber`, so gems of this family can be loaded together.

## Quick start

```ruby
require "publicprojects/kypros_national_passport_number"

# A well-formed value passes.
PublicProjects::KyprosNationalPassportNumber.validate("K12345678") # => nil
PublicProjects::KyprosNationalPassportNumber.valid?("K12345678") # => true

# A malformed value fails with the rule it broke.
PublicProjects::KyprosNationalPassportNumber.validate("§12345678") # => :characters
```

## Tutorial

### 1. Validate what the user typed

```ruby
require "publicprojects/kypros_national_passport_number"

typed = "K12345678"
PublicProjects::KyprosNationalPassportNumber.validate(typed) # => nil
PublicProjects::KyprosNationalPassportNumber.valid?(typed) # => true
```

### 2. Tell the user what is wrong

```ruby
require "publicprojects/kypros_national_passport_number"

messages = {
  characters: "This number contains characters that are not allowed.",
  length: "This number has the wrong number of characters.",
  checksum: "This number looks mistyped: its check digit does not match.",
  date: "The date of birth in this number is not a real date.",
  structure: "This number does not follow the issuing rules."
}

error = PublicProjects::KyprosNationalPassportNumber.validate("§12345678")
error # => :characters
messages.fetch(error) # => "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```ruby
require "publicprojects/kypros_national_passport_number"

number = PublicProjects::KyprosNationalPassportNumber::Identifier.parse("K12345678")
number.value # => "K12345678"
number.to_s # => "K12345678"
"stored #{number.value.length} characters" # => "stored 9 characters"
```

### 4. Normalize before storing

```ruby
require "publicprojects/kypros_national_passport_number"

PublicProjects::KyprosNationalPassportNumber.compact("K12345678") # => "K12345678"
```

### 5. Check many values at once

```ruby
require "publicprojects/kypros_national_passport_number"

inputs = ["K12345678", "§12345678", ""]
inputs.select { |value| PublicProjects::KyprosNationalPassportNumber.valid?(value) } # => ["K12345678"]
inputs.count { |value| PublicProjects::KyprosNationalPassportNumber.validate(value) } # => 2
```

### 6. Catch an invalid value

```ruby
require "publicprojects/kypros_national_passport_number"

error =
  begin
    PublicProjects::KyprosNationalPassportNumber::Identifier.parse("§12345678")
  rescue PublicProjects::KyprosNationalPassportNumber::Error => e
    e
  end
error.kind # => :characters
error.message # => "characters that cannot appear in this identifier"
PublicProjects::KyprosNationalPassportNumber.describe(:characters) # => "characters that cannot appear in this identifier"

PublicProjects::KyprosNationalPassportNumber::Identifier.try_parse("§12345678") # => nil
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `K12345678` | `nil` |
| `E123456` | `nil` |
| `E12345678` | `:length` |
| `X1234567` | `:structure` |
| `§12345678` | `:characters` |

## Format

passports before 13/12/2010 begin with 'E' followed by 6 digits (e.g. E123456); biometric passports issued after 13/12/2010 begin with 'K' followed by 8 digits (e.g. K12345678).

## Validation rules

An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and eight digits. No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§12345678` |
| `:structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `X1234567` |
| `:length` | too few or too many characters once separators are removed | `E12345678` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `PublicProjects::KyprosNationalPassportNumber.validate(value) -> Symbol or nil` | Check a value; on failure, name the rule it broke. |
| `PublicProjects::KyprosNationalPassportNumber.valid?(value) -> true or false` | Check a value when only yes or no matters. |
| `PublicProjects::KyprosNationalPassportNumber.compact(value) -> String` | The normalized form that is validated and stored. |
| `PublicProjects::KyprosNationalPassportNumber.describe(kind) -> String` | A fixed description of an error kind. |
| `PublicProjects::KyprosNationalPassportNumber::Identifier` | A validated, frozen value: `.parse(value)` or `.new(value)` (raise `Error`), `.try_parse(value)` (returns `nil`), `#value`, `#to_s`; `==`, `eql?`, `hash` and `<=>` use the compact form. |
| `PublicProjects::KyprosNationalPassportNumber::Error` | Raised by `parse`; `#kind` names the rule (`:characters`, `:length`, `:checksum`, `:date`, `:structure`). Subclass of `ArgumentError`. |
| `PublicProjects::KyprosNationalPassportNumber::KINDS` | The five error kinds, in order. |

A value that is not a `String` is a programming error, not invalid data: every function raises `TypeError` for it. Input is read as UTF-8: a string in another encoding is converted, and invalid bytes never raise (they are reported as `:characters` like any other character outside the scheme). Full documentation is in the YARD comments (`yard doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the YARD documentation comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Warning-free under `ruby -w`; frozen string literals; ASCII-only character tests (explicit ranges such as `[0-9]`, never `[[:digit:]]`, which accepts other scripts), as the Rust crate's byte tests.
- **Same as Rust.** Results match the Rust crate `kypros-national-passport-number` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. This scheme publishes no check-digit algorithm, so format rules are all that can be checked.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
rake test               # unit tests, worked examples and the README examples
ruby -wc lib/**/*.rb     # syntax and warnings
gem build *.gemspec
```

## References

- [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)
- [Specification](spec/index.md)
- Lily Design System `kypros-national-passport-number-input` and `kypros-national-passport-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
