# ==== sri-lanka-national-identity-card
def _validate_compact(s: str) -> ErrorKind | None:
    # Only digits and upper-case letters may appear (the old form ends in V or X).
    if not _is_upper_alnum(s):
        return ErrorKind.CHARACTERS
    # Pick out the three-digit day-of-year field according to the form:
    # old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    # new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    # any other length is Length.
    if len(s) == 10 and _is_digits(s[:9]) and s[9] in "VX":
        day = _field(s[2:5])
    elif len(s) == 12 and _is_digits(s):
        day = _field(s[4:7])
    elif len(s) in (10, 12):
        return ErrorKind.STRUCTURE
    else:
        return ErrorKind.LENGTH
    # The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    # error. No check digit is applied because none is published.
    return None if 1 <= day <= 366 or 501 <= day <= 866 else ErrorKind.DATE
# TESTS
def test_accepts_both_forms() -> None:
    # The twelve-digit form issued since 2016.
    expect("197419202757", None)
    # Day 399 falls between the male and female ranges.
    expect("743992757V", ErrorKind.DATE)
    # The old form must end in V or X.
    expect("742192757Q", ErrorKind.STRUCTURE)


def test_covers_worked_cases() -> None:
    expect("742192757", ErrorKind.LENGTH)
