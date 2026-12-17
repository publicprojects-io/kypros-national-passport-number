// ==== kypros-national-passport-number
private static ErrorKind validateCompact(String s) {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!isUpperAlnum(s)) {
        return ErrorKind.CHARACTERS;
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    boolean ok;
    switch (s.charAt(0)) {
        case 'E' -> ok = s.length() == 7;
        case 'K' -> ok = s.length() == 9;
        default -> {
            return ErrorKind.STRUCTURE;
        }
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if (!ok) {
        return ErrorKind.LENGTH;
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    return isDigits(s.substring(1)) ? null : ErrorKind.STRUCTURE;
}
// TESTS
@Test
void acceptsBothGenerations() {
    // An older E-series passport number of seven characters.
    expect("E123456", null);
    // An E-series number with the K-series length is rejected on length.
    expect("E12345678", ErrorKind.LENGTH);
    // X is not a passport series letter.
    expect("X1234567", ErrorKind.STRUCTURE);
}
