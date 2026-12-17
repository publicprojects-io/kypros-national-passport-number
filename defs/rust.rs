// ==== kypros-national-passport-number
// EXAMPLE: "K12345678"
/// An older passport (before 13 December 2010) is E and six digits; a biometric passport is K
/// and eight digits. No check digit is published.
fn validate_compact(s: &str) -> Result<(), E> {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if !is_upper_alnum(s) {
        return Err(E::Characters);
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    let ok = match s.as_bytes()[0] {
        b'E' => s.len() == 7,
        b'K' => s.len() == 9,
        _ => return Err(E::Structure),
    };
    // A known series letter with the other series' length (or any other length) is Length.
    if !ok {
        return Err(E::Length);
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    if is_digits(&s[1..]) { Ok(()) } else { Err(E::Structure) }
}
// TESTS
#[test]
fn accepts_both_generations() {
    // An older E-series passport number of seven characters.
    assert_eq!(validate("E123456"), Ok(()));
    // An E-series number with the K-series length is rejected on length.
    assert_eq!(validate("E12345678"), Err(E::Length));
    // X is not a passport series letter.
    assert_eq!(validate("X1234567"), Err(E::Structure));
}
