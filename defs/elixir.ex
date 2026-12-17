# ==== kypros-national-passport-number
defp validate_compact(s) do
  # Only digits and upper-case letters may appear; anything else is a Characters error.
  if not is_upper_alnum(s) do
    {:error, :characters}
  else
    # The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    # (biometric) is 9. Any other first character is not a known series: Structure.
    ok =
      case :binary.at(s, 0) do
        ?E -> byte_size(s) == 7
        ?K -> byte_size(s) == 9
        _ -> :structure
      end

    cond do
      ok == :structure ->
        {:error, :structure}

      # A known series letter with the other series' length (or any other length) is Length.
      not ok ->
        {:error, :length}

      # Everything after the series letter must be digits. No check digit is applied because
      # none is published.
      is_digits(binary_part(s, 1, byte_size(s) - 1)) ->
        :ok

      true ->
        {:error, :structure}
    end
  end
end
# TESTS
test "accepts both generations" do
  # An older E-series passport number of seven characters.
  expect("E123456", :ok)
  # An E-series number with the K-series length is rejected on length.
  expect("E12345678", :length)
  # X is not a passport series letter.
  expect("X1234567", :structure)
end
