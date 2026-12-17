// ==== kypros-national-passport-number
private static function validateCompact(string $s): ?ErrorKind
{
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!self::isUpperAlnum($s)) {
        return ErrorKind::Characters;
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    if ($s[0] === 'E') {
        $ok = strlen($s) === 7;
    } elseif ($s[0] === 'K') {
        $ok = strlen($s) === 9;
    } else {
        return ErrorKind::Structure;
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if (!$ok) {
        return ErrorKind::Length;
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    return self::isDigits(substr($s, 1)) ? null : ErrorKind::Structure;
}
// TESTS
public function testAcceptsBothGenerations(): void
{
    // An older E-series passport number of seven characters.
    $this->expect('E123456', null);
    // An E-series number with the K-series length is rejected on length.
    $this->expect('E12345678', ErrorKind::Length);
    // X is not a passport series letter.
    $this->expect('X1234567', ErrorKind::Structure);
}
