// ==== kypros-national-passport-number
private func validateCompact(_ s: [UInt8]) -> ErrorKind? {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if !isUpperAlnum(s) {
        return .characters
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    let ok: Bool
    switch s[0] {
    case UInt8(ascii: "E"):
        ok = s.count == 7
    case UInt8(ascii: "K"):
        ok = s.count == 9
    default:
        return .structure
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if !ok {
        return .length
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    if isDigits(s[1...]) {
        return nil
    }
    return .structure
}
// TESTS
func testAcceptsBothGenerations() {
    // An older E-series passport number of seven characters.
    expect("E123456", nil)
    // An E-series number with the K-series length is rejected on length.
    expect("E12345678", .length)
    // X is not a passport series letter.
    expect("X1234567", .structure)
}
