---
title: "Test vectors: Kypros Passport Number (Kypros)"
identifier: kypros-national-passport-number
version: 0.1.1
status: accepted
---

# Test vectors: Kypros Passport Number (Kypros)

Every row is a test that an implementation MUST pass ([REQ-30](requirements.md#req-30),
[REQ-31](requirements.md#req-31)). The same vectors are in
[test-vectors.json](../test-vectors.json). Each comes from the reference implementation's
documentation and tests and is checked against it. Inputs are shown in backticks;
"(empty string)" is the empty string, and `\|` stands for a vertical bar.

## Worked examples

`Expected` is `Ok` (valid) or the error kind `validate(input)` reports. `Compact form` is
`compact(input)`.

| ID | Input | Expected | Compact form |
|---|---|---|---|
| <a id="tv-1"></a>TV-1 | `K12345678` | `Ok` | `K12345678` |
| <a id="tv-2"></a>TV-2 | `E123456` | `Ok` | `E123456` |
| <a id="tv-3"></a>TV-3 | `E12345678` | `Length` | `E12345678` |
| <a id="tv-4"></a>TV-4 | `X1234567` | `Structure` | `X1234567` |
| <a id="tv-5"></a>TV-5 | `§12345678` | `Characters` | `§12345678` |

## Compact examples

| ID | Input | `compact(input)` |
|---|---|---|
| <a id="cv-1"></a>CV-1 | `K12345678` | `K12345678` |
