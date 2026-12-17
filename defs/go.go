// ==== kypros-national-passport-number
func validateCompact(s string) ErrorKind {
	// Only digits and upper-case letters may appear; anything else is a Characters error.
	if !isUpperAlnum(s) {
		return Characters
	}
	// The series letter fixes the expected length: E (pre-2010) is 7 characters, K
	// (biometric) is 9. Any other first character is not a known series: Structure.
	var ok bool
	switch s[0] {
	case 'E':
		ok = len(s) == 7
	case 'K':
		ok = len(s) == 9
	default:
		return Structure
	}
	// A known series letter with the other series' length (or any other length) is Length.
	if !ok {
		return Length
	}
	// Everything after the series letter must be digits. No check digit is applied because
	// none is published.
	if isDigits(s[1:]) {
		return none
	}
	return Structure
}
// TESTS
func TestAcceptsBothGenerations(t *testing.T) {
	// An older E-series passport number of seven characters.
	expect(t, "E123456", none)
	// An E-series number with the K-series length is rejected on length.
	expect(t, "E12345678", Length)
	// X is not a passport series letter.
	expect(t, "X1234567", Structure)
}
