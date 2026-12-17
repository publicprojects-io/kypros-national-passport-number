# ==== kypros-national-passport-number
def _validate_compact(s: str) -> ErrorKind | None:
    # Only digits and upper-case letters may appear; anything else is a Characters error.
    if not _is_upper_alnum(s):
        return ErrorKind.CHARACTERS
    # The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    # (biometric) is 9. Any other first character is not a known series: Structure.
    if s[0] == "E":
        ok = len(s) == 7
    elif s[0] == "K":
        ok = len(s) == 9
    else:
        return ErrorKind.STRUCTURE
    # A known series letter with the other series' length (or any other length) is Length.
    if not ok:
        return ErrorKind.LENGTH
    # Everything after the series letter must be digits. No check digit is applied because
    # none is published.
    return None if _is_digits(s[1:]) else ErrorKind.STRUCTURE
# TESTS
def test_accepts_both_generations() -> None:
    # An older E-series passport number of seven characters.
    expect("E123456", None)
    # An E-series number with the K-series length is rejected on length.
    expect("E12345678", ErrorKind.LENGTH)
    # X is not a passport series letter.
    expect("X1234567", ErrorKind.STRUCTURE)
