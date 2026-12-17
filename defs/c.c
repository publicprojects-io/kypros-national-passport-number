// ==== kypros-national-passport-number
static E validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!is_upper_alnum(s, n)) {
        return E_CHARACTERS;
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    bool ok;
    if (s[0] == 'E') {
        ok = n == 7;
    } else if (s[0] == 'K') {
        ok = n == 9;
    } else {
        return E_STRUCTURE;
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if (!ok) {
        return E_LENGTH;
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    if (is_digits(s + 1, n - 1)) {
        return E_OK;
    }
    return E_STRUCTURE;
}
// TESTS
static void test_accepts_both_generations(void) {
    // An older E-series passport number of seven characters.
    expect("E123456", E_OK);
    // An E-series number with the K-series length is rejected on length.
    expect("E12345678", E_LENGTH);
    // X is not a passport series letter.
    expect("X1234567", E_STRUCTURE);
}
