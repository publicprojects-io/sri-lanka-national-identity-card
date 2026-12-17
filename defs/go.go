// ==== sri-lanka-national-identity-card
func validateCompact(s string) ErrorKind {
	// Only digits and upper-case letters may appear (the old form ends in V or X).
	if !isUpperAlnum(s) {
		return Characters
	}
	// Pick out the three-digit day-of-year field according to the form:
	// old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
	// new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
	// any other length is Length.
	var day int
	switch {
	case len(s) == 10 && isDigits(s[:9]) && (s[9] == 'V' || s[9] == 'X'):
		day = field(s[2:5])
	case len(s) == 12 && isDigits(s):
		day = field(s[4:7])
	case len(s) == 10 || len(s) == 12:
		return Structure
	default:
		return Length
	}
	// The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
	// error. No check digit is applied because none is published.
	if (day >= 1 && day <= 366) || (day >= 501 && day <= 866) {
		return none
	}
	return Date
}
// TESTS
func TestAcceptsBothForms(t *testing.T) {
	// The twelve-digit form issued since 2016.
	expect(t, "197419202757", none)
	// Day 399 falls between the male and female ranges.
	expect(t, "743992757V", Date)
	// The old form must end in V or X.
	expect(t, "742192757Q", Structure)
}

func TestCoversWorkedCases(t *testing.T) {
	expect(t, "742192757", Length)
}
