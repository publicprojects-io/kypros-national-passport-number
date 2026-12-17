# ==== kypros-national-passport-number
def validate_compact(s)
  # Only digits and upper-case letters may appear; anything else is a Characters error.
  return :characters unless is_upper_alnum(s)

  # The series letter fixes the expected length: E (pre-2010) is 7 characters, K
  # (biometric) is 9. Any other first character is not a known series: Structure.
  ok =
    case s[0]
    when "E" then s.length == 7
    when "K" then s.length == 9
    else return :structure
    end
  # A known series letter with the other series' length (or any other length) is Length.
  return :length unless ok

  # Everything after the series letter must be digits. No check digit is applied because
  # none is published.
  is_digits(s[1..]) ? nil : :structure
end
# TESTS
def test_accepts_both_generations
  # An older E-series passport number of seven characters.
  assert_kind "E123456", nil
  # An E-series number with the K-series length is rejected on length.
  assert_kind "E12345678", :length
  # X is not a passport series letter.
  assert_kind "X1234567", :structure
end
