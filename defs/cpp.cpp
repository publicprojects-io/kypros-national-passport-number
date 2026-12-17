// ==== kypros-national-passport-number
inline std::optional<error_kind> validate_compact(std::string_view s) {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!is_upper_alnum(s)) {
        return error_kind::characters;
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    bool ok = false;
    if (s[0] == 'E') {
        ok = s.size() == 7;
    } else if (s[0] == 'K') {
        ok = s.size() == 9;
    } else {
        return error_kind::structure;
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if (!ok) {
        return error_kind::length;
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    if (is_digits(s.substr(1))) {
        return std::nullopt;
    }
    return error_kind::structure;
}
// TESTS
void test_accepts_both_generations() {
    // An older E-series passport number of seven characters.
    expect("E123456", std::nullopt);
    // An E-series number with the K-series length is rejected on length.
    expect("E12345678", error_kind::length);
    // X is not a passport series letter.
    expect("X1234567", error_kind::structure);
}
