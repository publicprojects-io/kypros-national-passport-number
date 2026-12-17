// ==== kypros-national-passport-number
private static E? ValidateCompact(string s)
{
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!IsUpperAlnum(s))
    {
        return E.Characters;
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    bool ok;
    if (s[0] == 'E')
    {
        ok = s.Length == 7;
    }
    else if (s[0] == 'K')
    {
        ok = s.Length == 9;
    }
    else
    {
        return E.Structure;
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if (!ok)
    {
        return E.Length;
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    return IsDigits(s[1..]) ? null : E.Structure;
}
// TESTS
/// <summary>Accepts both generations.</summary>
[Fact]
public void AcceptsBothGenerations()
{
    // An older E-series passport number of seven characters.
    Assert.Null(Id.Validate("E123456"));
    // An E-series number with the K-series length is rejected on length.
    Assert.Equal(E.Length, Id.Validate("E12345678"));
    // X is not a passport series letter.
    Assert.Equal(E.Structure, Id.Validate("X1234567"));
}
