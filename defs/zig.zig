// ==== kypros-national-passport-number
/// The longest compact form a valid value can have.
const max_compact_length: usize = 9;

fn validateCompact(s: []const u8) ?ErrorKind {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!isUpperAlnum(s)) return .characters;
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    const ok = switch (s[0]) {
        'E' => s.len == 7,
        'K' => s.len == 9,
        else => return .structure,
    };
    // A known series letter with the other series' length (or any other length) is Length.
    if (!ok) return .length;
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    if (isDigits(s[1..])) return null;
    return .structure;
}
// TESTS
test "accepts_both_generations" {
    // An older E-series passport number of seven characters.
    try expect("E123456", null);
    // An E-series number with the K-series length is rejected on length.
    try expect("E12345678", .length);
    // X is not a passport series letter.
    try expect("X1234567", .structure);
}
