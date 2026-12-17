# kypros-national-passport-number-with-kotlin

Validate the **Kypros Passport Number** of **Kypros** — Αριθμός Διαβατηρίου / Pasaport Numarası (Κύπρος / Kıbrıs) — in Kotlin.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Kotlin twin of the Rust crate [`kypros-national-passport-number`](https://github.com/publicprojects-io/kypros-national-passport-number/tree/main/implementations/rust): same rules, same results.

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

Gradle (Kotlin DSL):

```kotlin
implementation("io.publicprojects:kypros-national-passport-number-with-kotlin:0.1.1")
```

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>kypros-national-passport-number-with-kotlin</artifactId>
  <version>0.1.1</version>
</dependency>
```

The package targets the JVM, Java 17 or later, and its only runtime dependency is the Kotlin standard library. Its Kotlin package is `io.publicprojects.kypros_national_passport_number`, so it can be used alongside the other identifier packages of this family. It is usable from Java too: the companion functions are `@JvmStatic`.

## Quick start

```kotlin
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber

// A well-formed value passes.
KyprosNationalPassportNumber.validate("K12345678") // null
KyprosNationalPassportNumber.isValid("K12345678") // true

// A malformed value fails with the rule it broke.
KyprosNationalPassportNumber.validate("\u00a712345678") // ErrorKind.CHARACTERS
```

## Tutorial

### 1. Validate what the user typed

```kotlin
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber
import io.publicprojects.kypros_national_passport_number.ErrorKind
import io.publicprojects.kypros_national_passport_number.IdentifierException
import kotlin.test.*

val typed = "K12345678"
if (KyprosNationalPassportNumber.validate(typed) == null) {
    // Accept the value.
}
assertTrue(KyprosNationalPassportNumber.isValid(typed))
```

### 2. Tell the user what is wrong

```kotlin
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber
import io.publicprojects.kypros_national_passport_number.ErrorKind
import io.publicprojects.kypros_national_passport_number.IdentifierException
import kotlin.test.*

fun message(error: ErrorKind): String = when (error) {
    ErrorKind.CHARACTERS -> "This number contains characters that are not allowed."
    ErrorKind.LENGTH -> "This number has the wrong number of characters."
    ErrorKind.CHECKSUM -> "This number looks mistyped: its check digit does not match."
    ErrorKind.DATE -> "The date of birth in this number is not a real date."
    ErrorKind.STRUCTURE -> "This number does not follow the issuing rules."
}

val error = KyprosNationalPassportNumber.validate("\u00a712345678")
assertEquals("This number contains characters that are not allowed.", error?.let { message(it) })
```

### 3. Keep the validated value

```kotlin
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber
import io.publicprojects.kypros_national_passport_number.ErrorKind
import io.publicprojects.kypros_national_passport_number.IdentifierException
import kotlin.test.*

val id = KyprosNationalPassportNumber.parse("K12345678")
assertEquals("K12345678", id.value)
assertEquals("stored 9 characters", "stored ${id.value.length} characters")
```

### 4. Normalize before storing

```kotlin
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber
import io.publicprojects.kypros_national_passport_number.ErrorKind
import io.publicprojects.kypros_national_passport_number.IdentifierException
import kotlin.test.*

assertEquals("K12345678", KyprosNationalPassportNumber.compact("K12345678"))
```

### 5. Check many values at once

```kotlin
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber
import io.publicprojects.kypros_national_passport_number.ErrorKind
import io.publicprojects.kypros_national_passport_number.IdentifierException
import kotlin.test.*

val inputs = listOf("K12345678", "\u00a712345678", "")
val accepted = inputs.filter { KyprosNationalPassportNumber.isValid(it) }
assertEquals(listOf("K12345678"), accepted)

val problems = inputs.mapNotNull { KyprosNationalPassportNumber.validate(it) }
assertEquals(2, problems.size)
```

### 6. Catch an invalid value

```kotlin
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber
import io.publicprojects.kypros_national_passport_number.ErrorKind
import io.publicprojects.kypros_national_passport_number.IdentifierException
import kotlin.test.*

val thrown = assertFailsWith<IdentifierException> { KyprosNationalPassportNumber.parse("\u00a712345678") }
assertEquals(ErrorKind.CHARACTERS, thrown.kind)
assertNull(KyprosNationalPassportNumber.parseOrNull("\u00a712345678"))
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `K12345678` | `null` |
| `E123456` | `null` |
| `E12345678` | `ErrorKind.LENGTH` |
| `X1234567` | `ErrorKind.STRUCTURE` |
| `§12345678` | `ErrorKind.CHARACTERS` |

## Format

passports before 13/12/2010 begin with 'E' followed by 6 digits (e.g. E123456); biometric passports issued after 13/12/2010 begin with 'K' followed by 8 digits (e.g. K12345678).

## Validation rules

An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and eight digits. No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind.CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§12345678` |
| `ErrorKind.STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `X1234567` |
| `ErrorKind.LENGTH` | too few or too many characters once separators are removed | `E12345678` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `KyprosNationalPassportNumber.validate(value: String): ErrorKind?` | Check a value; on failure, name the rule it broke (`null` means valid). |
| `KyprosNationalPassportNumber.isValid(value: String): Boolean` | Check a value when only yes or no matters. |
| `KyprosNationalPassportNumber.compact(value: String): String` | The normalized form that is validated and stored. |
| `KyprosNationalPassportNumber` | A validated value: `parse` (throws), `parseOrNull`, `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind` names the rule. Extends `IllegalArgumentException`. |

Parameters are non-null `String`s; a Java caller passing null gets a `NullPointerException`, a programming error rather than invalid data. Full documentation is in the KDoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the KDoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with all warnings as errors; `KyprosNationalPassportNumber` is a final, immutable class (a plain class rather than a value class, so that Java callers see ordinary, unmangled method names).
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
mvn verify        # compile with all warnings (and -Wextra checks) as errors, then run the tests
```

## References

- [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)
- [Specification](spec/index.md)
- Lily Design System `kypros-national-passport-number-input` and `kypros-national-passport-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
