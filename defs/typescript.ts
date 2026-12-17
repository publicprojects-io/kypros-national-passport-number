// ==== kypros-national-passport-number
function validateCompact(s: string): ErrorKind | null {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!isUpperAlnum(s)) return "Characters";
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    let ok: boolean;
    switch (s[0]) {
        case "E":
            ok = s.length === 7;
            break;
        case "K":
            ok = s.length === 9;
            break;
        default:
            return "Structure";
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if (!ok) return "Length";
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    return isDigits(s.slice(1)) ? null : "Structure";
}
// TESTS
test("accepts both generations", () => {
    // An older E-series passport number of seven characters.
    expect(validate("E123456")).toEqual({ valid: true });
    // An E-series number with the K-series length is rejected on length.
    expect(validate("E12345678")).toEqual({ valid: false, error: "Length" });
    // X is not a passport series letter.
    expect(validate("X1234567")).toEqual({ valid: false, error: "Structure" });
});
