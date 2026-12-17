// ==== sri-lanka-national-identity-card
// EXAMPLE: "742192757V"
/// Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the
/// year (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the
/// four-digit year, the same day of the year, a four-digit serial and the check digit. The
/// check-digit algorithm is not published, so only the shape and the day of the year (1 to 366,
/// or 501 to 866) are checked.
fn validate_compact(s: &str) -> Result<(), E> {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if !is_upper_alnum(s) {
        return Err(E::Characters);
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    let day = match s.len() {
        10 if is_digits(&s[..9]) && matches!(s.as_bytes()[9], b'V' | b'X') => field(&s[2..5]),
        12 if is_digits(s) => field(&s[4..7]),
        10 | 12 => return Err(E::Structure),
        _ => return Err(E::Length),
    };
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    if (1..=366).contains(&day) || (501..=866).contains(&day) { Ok(()) } else { Err(E::Date) }
}
// TESTS
#[test]
fn accepts_both_forms() {
    // The twelve-digit form issued since 2016.
    assert_eq!(validate("197419202757"), Ok(()));
    // Day 399 falls between the male and female ranges.
    assert_eq!(validate("743992757V"), Err(E::Date));
    // The old form must end in V or X.
    assert_eq!(validate("742192757Q"), Err(E::Structure));
}

#[test]
fn covers_worked_cases() {
    assert_eq!(validate("742192757"), Err(E::Length));
}
