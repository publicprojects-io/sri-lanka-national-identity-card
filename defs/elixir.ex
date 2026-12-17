# ==== sri-lanka-national-identity-card
defp validate_compact(s) do
  # Only digits and upper-case letters may appear (the old form ends in V or X).
  if not is_upper_alnum(s) do
    {:error, :characters}
  else
    # Pick out the three-digit day-of-year field according to the form:
    # old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    # new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    # any other length is Length.
    day =
      cond do
        byte_size(s) == 10 and is_digits(binary_part(s, 0, 9)) and :binary.at(s, 9) in [?V, ?X] ->
          field(binary_part(s, 2, 3))

        byte_size(s) == 12 and is_digits(s) ->
          field(binary_part(s, 4, 3))

        byte_size(s) in [10, 12] ->
          :structure

        true ->
          :length
      end

    cond do
      is_atom(day) -> {:error, day}
      # The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
      # error. No check digit is applied because none is published.
      day in 1..366 or day in 501..866 -> :ok
      true -> {:error, :date}
    end
  end
end
# TESTS
test "accepts both forms" do
  # The twelve-digit form issued since 2016.
  expect("197419202757", :ok)
  # Day 399 falls between the male and female ranges.
  expect("743992757V", :date)
  # The old form must end in V or X.
  expect("742192757Q", :structure)
end

test "covers worked cases" do
  expect("742192757", :length)
end
