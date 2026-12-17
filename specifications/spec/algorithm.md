---
title: "Algorithm: Kypros Passport Number (Kypros)"
identifier: kypros-national-passport-number
version: 0.1.0
status: accepted
---

# Algorithm: Kypros Passport Number (Kypros)

This document defines `validate` and `compact` exactly. It is written from the reference
implementation, the Rust crate [`kypros-national-passport-number`](https://github.com/publicprojects-io/kypros-national-passport-number/tree/main/implementations/rust) (validator `kypros-national-passport-number`), and
its comments; an implementation that follows it gives the same result as the Rust crate for every
input ([REQ-11](requirements.md#req-11)).

## Conventions

- Strings are sequences of characters (Unicode scalar values). `len(s)` is the number of
  **bytes** of the UTF-8 encoding of `s`; once a step has established that `s` is all ASCII,
  bytes and characters coincide. Where a length is measured before the ASCII check, the steps
  say so.
- Positions are 0-based. `s[i]` is the character at position `i`; `s[a..b]` is the characters
  at positions `a` to `b - 1`; `s[a..]` runs to the end.
- `report K` stops and returns the error kind `K`; `accept` stops and returns success. `x mod n`
  is the non-negative remainder. Integer arithmetic is exact unless a step says otherwise.
- `code(c)` is the code point of a character; `utf8(s)` is the sequence of bytes of the UTF-8
  encoding of `s`. Character tests are ASCII-only: a digit is `0`-`9`,
  an upper-case letter is `A`-`Z`, and no other Unicode digit or letter qualifies.
- Helpers called by name are defined in [Helpers](#helpers) at the end.

## Overview

```text
function validate(value):
    return validate_compact(compact(value))

function is_valid(value):
    return validate(value) is success
```

Normalization: `compact(value) = strip_separators(value)`: every space, full stop `.`, hyphen-minus `-` and solidus `/` is removed; nothing else is touched. See [strip_separators](#strip_separators).

Summary of the rules: An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and eight digits. No check digit is published.

The error kinds this identifier can report, in the order its rules first reach them:

1. `Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
3. `Length`: too few or too many characters once separators are removed.

## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

This identifier is checked for format only: no check digit is published, so no checksum is
applied.

1. **Characters.** `is_upper_alnum(s)` must hold (non-empty, only ASCII digits and upper-case
   letters), else report `Characters`.
2. **Series letter.** `s[0]` must be `E` (passports before 13 December 2010) or `K`
   (biometric), else report `Structure`. This is checked before the length.
3. **Length.** For `E`, `len(s)` must be 7; for `K`, 9. Otherwise report `Length`.
4. **Digits.** `s[1..]` must be all digits (`is_digits`), else report `Structure`.
5. Accept.

## Pseudocode

```text
function validate_compact(s):
    if not is_upper_alnum(s):
        report Characters                                      # Characters
    if s[0] == "E": ok = (len(s) == 7)
    else if s[0] == "K": ok = (len(s) == 9)
    else: report Structure                                     # Structure
    if not ok:
        report Length                                          # Length
    if not is_digits(s[1..]):
        report Structure                                       # Structure
    accept
```

## Notes

- The series letter wins over the length: `X1234567` is `Structure`, and `E12345678` (an E
  with the K length) is `Length`. A value starting with a digit is `Structure` whatever its
  length.
- Examples: `E123456` and `K12345678` are valid.
- Lower-case letters and non-ASCII characters are `Characters`.

## Helpers

The shared helpers this algorithm uses, with the same names and meaning as in the reference
implementation.

### strip_separators

`strip_separators(value) -> string`

The value with every space (U+0020), full stop `.`, hyphen-minus `-` and solidus `/` removed. Every
other character, including other whitespace and non-ASCII characters, is kept in order.

```text
function strip_separators(value):
    out = ""
    for each character c of value:
        if c is not one of ' ', '.', '-', '/':
            out = out + c
    return out
```

### is_digits

`is_digits(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit `0`-`9`.

```text
function is_digits(s):
    return len(s) > 0 and every character of s is in '0'..'9'
```

### is_upper_alnum

`is_upper_alnum(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit or an ASCII upper-case letter.

```text
function is_upper_alnum(s):
    return len(s) > 0 and every character of s is in '0'..'9' or 'A'..'Z'
```

## Source

The reference implementation is section `kypros-national-passport-number` of `generator/defs/kypros-national-passport-number/defs/rust.rs` in the Rust
generator, emitted as the crate [`kypros-national-passport-number`](https://github.com/publicprojects-io/kypros-national-passport-number/tree/main/implementations/rust).
