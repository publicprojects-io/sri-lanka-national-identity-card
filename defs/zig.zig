// ==== sri-lanka-national-identity-card
/// The longest compact form a valid value can have.
const max_compact_length: usize = 12;

fn validateCompact(s: []const u8) ?ErrorKind {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!isUpperAlnum(s)) return .characters;
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    const day: i64 = if (s.len == 10 and isDigits(s[0..9]) and (s[9] == 'V' or s[9] == 'X'))
        field(s[2..5])
    else if (s.len == 12 and isDigits(s))
        field(s[4..7])
    else if (s.len == 10 or s.len == 12)
        return .structure
    else
        return .length;
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    if ((day >= 1 and day <= 366) or (day >= 501 and day <= 866)) return null;
    return .date;
}
// TESTS
test "accepts_both_forms" {
    // The twelve-digit form issued since 2016.
    try expect("197419202757", null);
    // Day 399 falls between the male and female ranges.
    try expect("743992757V", .date);
    // The old form must end in V or X.
    try expect("742192757Q", .structure);
}

test "covers_worked_cases" {
    try expect("742192757", .length);
}
