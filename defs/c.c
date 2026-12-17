// ==== sri-lanka-national-identity-card
static E validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!is_upper_alnum(s, n)) {
        return E_CHARACTERS;
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    uint32_t day;
    if (n == 10 && is_digits(s, 9) && (s[9] == 'V' || s[9] == 'X')) {
        day = field(s + 2, 3);
    } else if (n == 12 && is_digits(s, n)) {
        day = field(s + 4, 3);
    } else if (n == 10 || n == 12) {
        return E_STRUCTURE;
    } else {
        return E_LENGTH;
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    if ((day >= 1 && day <= 366) || (day >= 501 && day <= 866)) {
        return E_OK;
    }
    return E_DATE;
}
// TESTS
static void test_accepts_both_forms(void) {
    // The twelve-digit form issued since 2016.
    expect("197419202757", E_OK);
    // Day 399 falls between the male and female ranges.
    expect("743992757V", E_DATE);
    // The old form must end in V or X.
    expect("742192757Q", E_STRUCTURE);
}

static void test_covers_worked_cases(void) {
    expect("742192757", E_LENGTH);
}
