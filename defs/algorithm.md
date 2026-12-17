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
