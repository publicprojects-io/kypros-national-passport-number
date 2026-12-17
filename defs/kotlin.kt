// ==== kypros-national-passport-number
private fun validateCompact(s: String): ErrorKind? {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!isUpperAlnum(s)) {
        return ErrorKind.CHARACTERS
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    val ok = when (s[0]) {
        'E' -> s.length == 7
        'K' -> s.length == 9
        else -> return ErrorKind.STRUCTURE
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if (!ok) {
        return ErrorKind.LENGTH
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    return if (isDigits(s.substring(1))) null else ErrorKind.STRUCTURE
}
// TESTS
@Test
fun acceptsBothGenerations() {
    // An older E-series passport number of seven characters.
    expect("E123456", null)
    // An E-series number with the K-series length is rejected on length.
    expect("E12345678", ErrorKind.LENGTH)
    // X is not a passport series letter.
    expect("X1234567", ErrorKind.STRUCTURE)
}
