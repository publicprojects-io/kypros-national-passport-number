---
title: "Identifier: Kypros Passport Number (Kypros)"
identifier: kypros-national-passport-number
version: 0.1.1
status: accepted
---

# Identifier: Kypros Passport Number (Kypros)

| | |
|---|---|
| Country | Kypros |
| Country (native) | Κύπρος / Kıbrıs |
| ISO 3166 code | `CY` |
| Identifier | Kypros Passport Number |
| Native name | Αριθμός Διαβατηρίου / Pasaport Numarası |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Structure`, `Length` |

## Description

Passports issued before 13 December 2010 use the letter 'E' followed by six digits (e.g. E123456); biometric passports issued after that date use the letter 'K' followed by eight digits (e.g. K12345678).

## Where it is found

Kypros passport issued by the Civil Registry Department of the Ministry of the Interior.

## Validation is not verification

A value that passes `validate` is well formed. Only the issuing authority can say whether it was
issued, whether it is current, and to whom it belongs.

## References

- [Cypriot passport](https://en.wikipedia.org/wiki/Cypriot_passport)
- Lily Design System `kypros-national-passport-number-input` and `kypros-national-passport-number-view` components, whose documented format
  and validator the family follows.
- The reference implementation, the Rust crate [`kypros-national-passport-number`](https://github.com/publicprojects-io/kypros-national-passport-number/tree/main/implementations/rust).
