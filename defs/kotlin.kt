// ==== sri-lanka-national-identity-card
private fun validateCompact(s: String): ErrorKind? {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!isUpperAlnum(s)) {
        return ErrorKind.CHARACTERS
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    val day = if (s.length == 10 && isDigits(s.substring(0, 9)) && (s[9] == 'V' || s[9] == 'X')) {
        field(s.substring(2, 5))
    } else if (s.length == 12 && isDigits(s)) {
        field(s.substring(4, 7))
    } else if (s.length == 10 || s.length == 12) {
        return ErrorKind.STRUCTURE
    } else {
        return ErrorKind.LENGTH
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    return if (day in 1..366 || day in 501..866) null else ErrorKind.DATE
}
// TESTS
@Test
fun acceptsBothForms() {
    // The twelve-digit form issued since 2016.
    expect("197419202757", null)
    // Day 399 falls between the male and female ranges.
    expect("743992757V", ErrorKind.DATE)
    // The old form must end in V or X.
    expect("742192757Q", ErrorKind.STRUCTURE)
}

@Test
fun coversWorkedCases() {
    expect("742192757", ErrorKind.LENGTH)
}
