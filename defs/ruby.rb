# ==== sri-lanka-national-identity-card
def validate_compact(s)
  # Only digits and upper-case letters may appear (the old form ends in V or X).
  return :characters unless is_upper_alnum(s)

  # Pick out the three-digit day-of-year field according to the form:
  # old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
  # new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
  # any other length is Length.
  day =
    if s.length == 10 && is_digits(s[0...9]) && %w[V X].include?(s[9])
      field(s[2...5])
    elsif s.length == 12 && is_digits(s)
      field(s[4...7])
    elsif s.length == 10 || s.length == 12
      return :structure
    else
      return :length
    end
  # The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
  # error. No check digit is applied because none is published.
  (1..366).cover?(day) || (501..866).cover?(day) ? nil : :date
end
# TESTS
def test_accepts_both_forms
  # The twelve-digit form issued since 2016.
  assert_kind "197419202757", nil
  # Day 399 falls between the male and female ranges.
  assert_kind "743992757V", :date
  # The old form must end in V or X.
  assert_kind "742192757Q", :structure
end

def test_covers_worked_cases
  assert_kind "742192757", :length
end
