// ==== sri-lanka-national-identity-card
private func validateCompact(_ s: [UInt8]) -> ErrorKind? {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if !isUpperAlnum(s) {
        return .characters
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    let day: Int
    if s.count == 10 && isDigits(s[0..<9]) && (s[9] == UInt8(ascii: "V") || s[9] == UInt8(ascii: "X")) {
        day = field(s[2..<5])
    } else if s.count == 12 && isDigits(s) {
        day = field(s[4..<7])
    } else if s.count == 10 || s.count == 12 {
        return .structure
    } else {
        return .length
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    if (1...366).contains(day) || (501...866).contains(day) {
        return nil
    }
    return .date
}
// TESTS
func testAcceptsBothForms() {
    // The twelve-digit form issued since 2016.
    expect("197419202757", nil)
    // Day 399 falls between the male and female ranges.
    expect("743992757V", .date)
    // The old form must end in V or X.
    expect("742192757Q", .structure)
}

func testCoversWorkedCases() {
    expect("742192757", .length)
}
